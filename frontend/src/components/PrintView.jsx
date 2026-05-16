import React from 'react';
import { X, Printer as PrinterIcon } from 'lucide-react';

const PrintView = ({ note, onClose }) => {
  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <style>
        {`
          @media print {
            @page {
              margin: 15mm;
            }
            body {
              background: white;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>
      <div className="bg-white w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-xl flex flex-col no-print-shadow">
        {/* Header - Not Printed */}
        <div className="flex justify-between items-center p-4 border-b border-slate-100 print:hidden no-print">
          <div className="flex items-center space-x-2">
            <PrinterIcon className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-slate-700">打印预览</h3>
          </div>
          <div className="flex space-x-2">
            <button 
              onClick={() => window.print()} 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm flex items-center space-x-2"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>打印 / 导出 PDF</span>
            </button>
            <button 
              onClick={onClose} 
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-10 print:p-4 print:w-full" id="print-area">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-black mb-2 tracking-[0.2em] uppercase">送货单</h1>
            <div className="h-1 w-24 bg-black mx-auto"></div>
          </div>

          <div className="flex justify-between mb-10 text-sm">
            <div className="space-y-3">
              <p><span className="text-gray-500 w-20 inline-block">客户名称:</span> <span className="font-bold text-black text-xl border-b border-black/10 pb-1">{note.customer}</span></p>
              <p><span className="text-gray-500 w-20 inline-block">联系电话:</span> <span className="text-black">{note.phone || '-'}</span></p>
              <p><span className="text-gray-500 w-20 inline-block">送货地址:</span> <span className="text-black">{note.address || '-'}</span></p>
            </div>
            <div className="space-y-2 text-right">
              <p><span className="text-gray-500">单据编号:</span> <span className="font-mono font-bold text-black">{note.noteNumber}</span></p>
              <p><span className="text-gray-500">开单日期:</span> <span className="text-black">{new Date(note.date).toLocaleDateString()}</span></p>
              <div className="mt-4 print:block hidden">
                <div className="w-16 h-16 border border-black/20 rounded flex items-center justify-center text-[10px] text-gray-300 ml-auto">
                  二维码区域
                </div>
              </div>
            </div>
          </div>

          <table className="w-full mb-10 border-collapse">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="py-3 text-left font-bold text-black w-12">#</th>
                <th className="py-3 text-left font-bold text-black">商品名称 / 规格</th>
                <th className="py-3 text-center font-bold text-black">数量</th>
                <th className="py-3 text-center font-bold text-black">单位</th>
                <th className="py-3 text-right font-bold text-black">单价</th>
                <th className="py-3 text-right font-bold text-black">金额</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {note.items.map((item, index) => (
                <tr key={index}>
                  <td className="py-4 text-sm text-black">{index + 1}</td>
                  <td className="py-4 text-sm text-black">
                    <div className="font-bold">{item.productName}</div>
                    <div className="text-xs text-gray-500">{item.spec || '-'}</div>
                  </td>
                  <td className="py-4 text-sm text-center text-black font-bold">{item.quantity}</td>
                  <td className="py-4 text-sm text-center text-black">{item.unit || '-'}</td>
                  <td className="py-4 text-sm text-right text-black">¥{item.price.toFixed(2)}</td>
                  <td className="py-4 text-sm text-right text-black font-mono font-bold">¥{item.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black">
                <td colSpan="5" className="py-6 text-right font-bold text-black">
                  <span className="text-lg">合计金额 (大写): </span>
                  <span className="ml-2 underline decoration-dotted">
                    {/* Simplified total in words could be added here if needed */}
                  </span>
                </td>
                <td className="py-6 text-right font-bold text-2xl text-black">
                  ¥{note.totalAmount.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>

          <div className="flex justify-between mt-16 text-sm">
             <div className="w-1/3 border-t border-black pt-3 text-center">
               <p className="font-bold text-black mb-8">送货单位 (签章)</p>
               <div className="h-12"></div>
             </div>
             <div className="w-1/3"></div>
             <div className="w-1/3 border-t border-black pt-3 text-center">
               <p className="font-bold text-black mb-8">收货人 (签字)</p>
               <div className="h-12"></div>
             </div>
          </div>
          
          <div className="mt-12 pt-8 border-t border-gray-100 flex justify-between text-[10px] text-gray-400">
            <p>打印时间: {new Date().toLocaleString()}</p>
            <p>页码: 1 / 1</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrintView;
