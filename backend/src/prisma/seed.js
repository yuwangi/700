const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  // Check if data exists
  const count = await prisma.deliveryNote.count();
  if (count > 0) {
    console.log('Database already seeded');
    return;
  }

  console.log('Seeding database...');

  const note1 = await prisma.deliveryNote.create({
    data: {
      noteNumber: 'DN-20231027-001',
      customer: '上海科技发展有限公司',
      address: '上海市浦东新区张江高科路88号',
      phone: '13800138000',
      totalAmount: 15600.00,
      date: new Date('2023-10-27'),
      items: {
        create: [
          { productName: '高性能服务器', spec: 'Rack 2U', quantity: 2, unit: '台', price: 5000.00, amount: 10000.00 },
          { productName: '工业交换机', spec: '24 Port', quantity: 4, unit: '个', price: 1400.00, amount: 5600.00 }
        ]
      }
    }
  });

  const note2 = await prisma.deliveryNote.create({
    data: {
      noteNumber: 'DN-20231028-099',
      customer: '北京贸易中心',
      address: '北京市朝阳区建国路1号',
      phone: '010-12345678',
      totalAmount: 3200.50,
      date: new Date('2023-10-28'),
      items: {
        create: [
          { productName: '办公显示器', spec: '27 inch 4K', quantity: 1, unit: '台', price: 2500.00, amount: 2500.00 },
          { productName: '无线鼠标键套', spec: '黑色', quantity: 5, unit: '套', price: 140.10, amount: 700.50 }
        ]
      }
    }
  });

  console.log({ note1, note2 });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
