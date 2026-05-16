const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');
const prisma = new PrismaClient();

const createDeliveryNote = async (req, res) => {
  try {
    const { customer, address, phone, items, date } = req.body;

    // Validation
    if (!customer || !address || !phone || !date) {
      return res.status(400).json({ error: '缺少必填字段：客户、地址、电话、日期' });
    }
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: '请至少添加一个商品' });
    }
    
    for (const item of items) {
      if (!item.productName || !item.spec || !item.unit || !item.quantity || item.quantity <= 0 || item.price < 0) {
         return res.status(400).json({ error: '商品信息不完整，请检查名称、规格、单位和数量。' });
      }
    }

    // Calculate total
    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Sequential note number generation using transaction
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const sequenceKey = `DN-${dateStr}`;

    const note = await prisma.$transaction(async (tx) => {
      const sequence = await tx.sequence.upsert({
        where: { key: sequenceKey },
        update: { value: { increment: 1 } },
        create: { key: sequenceKey, value: 1 }
      });

      const noteNumber = `${sequenceKey}-${sequence.value.toString().padStart(3, '0')}`;

      return await tx.deliveryNote.create({
        data: {
          noteNumber,
          customer,
          address,
          phone,
          date: new Date(date),
          totalAmount,
          items: {
            create: items.map(item => ({
              productName: item.productName,
              spec: item.spec,
              quantity: Number(item.quantity),
              unit: item.unit,
              price: Number(item.price),
              amount: Number(item.quantity) * Number(item.price)
            }))
          }
        },
        include: {
          items: true
        }
      });
    });

    logger.info(`Created delivery note ${note.id} with number ${note.noteNumber}`);
    res.status(201).json(note);
  } catch (error) {
    logger.error('Error creating delivery note', error);
    res.status(500).json({ error: '创建送货单失败' });
  }
};

const getDeliveryNotes = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search = '', 
      sortBy = 'createdAt', 
      sortOrder = 'desc',
      startDate,
      endDate,
      minAmount,
      maxAmount
    } = req.query;

    const skip = (Number(page) - 1) * Number(limit);
    
    // Advanced filtering
    let where = {};
    
    if (search) {
      where.OR = [
        { customer: { contains: search } },
        { noteNumber: { contains: search } }
      ];
    }

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    if (minAmount || maxAmount) {
      where.totalAmount = {};
      if (minAmount) where.totalAmount.gte = parseFloat(minAmount);
      if (maxAmount) where.totalAmount.lte = parseFloat(maxAmount);
    }

    const [notes, total] = await Promise.all([
      prisma.deliveryNote.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { [sortBy]: sortOrder },
        include: { items: true }
      }),
      prisma.deliveryNote.count({ where })
    ]);

    res.json({
      data: notes,
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    logger.error('Error fetching delivery notes', error);
    res.status(500).json({ error: '获取送货单列表失败' });
  }
};

const getDeliveryNoteById = async (req, res) => {
  try {
    const { id } = req.params;
    const note = await prisma.deliveryNote.findUnique({
      where: { id: Number(id) },
      include: { items: true }
    });
    if (!note) return res.status(404).json({ error: '未找到送货单' });
    res.json(note);
  } catch (error) {
    logger.error('Error fetching delivery note', error);
    res.status(500).json({ error: '获取送货单详情失败' });
  }
};

const updateDeliveryNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { customer, address, phone, items, date, version } = req.body;

    if (version === undefined) {
      return res.status(400).json({ error: '缺少版本号，无法进行乐观锁验证' });
    }

    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const result = await prisma.$transaction(async (tx) => {
      // Optimistic locking check
      const currentNote = await tx.deliveryNote.findUnique({
        where: { id: Number(id) }
      });

      if (!currentNote) {
        throw new Error('NOT_FOUND');
      }

      if (currentNote.version !== version) {
        throw new Error('CONCURRENCY_ERROR');
      }

      // Delete existing items
      await tx.deliveryItem.deleteMany({
        where: { deliveryNoteId: Number(id) }
      });

      // Update note and recreate items, increment version
      return await tx.deliveryNote.update({
        where: { id: Number(id) },
        data: {
          customer,
          address,
          phone,
          date: new Date(date),
          totalAmount,
          version: { increment: 1 },
          items: {
            create: items.map(item => ({
              productName: item.productName,
              spec: item.spec,
              quantity: Number(item.quantity),
              unit: item.unit,
              price: Number(item.price),
              amount: Number(item.quantity) * Number(item.price)
            }))
          }
        },
        include: { items: true }
      });
    });

    logger.info(`Updated delivery note ${id}`);
    res.json(result);
  } catch (error) {
    if (error.message === 'NOT_FOUND') {
      return res.status(404).json({ error: '未找到送货单' });
    }
    if (error.message === 'CONCURRENCY_ERROR') {
      return res.status(409).json({ error: '该单据已被其他人修改，请刷新后重试。' });
    }
    logger.error('Error updating delivery note', error);
    res.status(500).json({ error: '更新送货单失败' });
  }
};

const deleteDeliveryNote = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.deliveryNote.delete({
      where: { id: Number(id) }
    });
    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    logger.error('Error deleting delivery note', error);
    res.status(500).json({ error: '删除送货单失败' });
  }
};

module.exports = {
  createDeliveryNote,
  getDeliveryNotes,
  getDeliveryNoteById,
  updateDeliveryNote,
  deleteDeliveryNote
};
