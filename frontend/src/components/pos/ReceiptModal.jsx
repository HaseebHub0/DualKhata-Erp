/**
 * ReceiptModal — thermal 80mm receipt, print, WhatsApp share, new sale.
 */
import { useRef } from "react";
import { X, Printer, MessageCircle, ShoppingCart } from "lucide-react";

export default function ReceiptModal({ isOpen, receipt, onClose, onNewSale }) {
    if (!isOpen || !receipt) return null;

    const printFrame = useRef(null);

    const handlePrint = () => window.print();

    const handleWhatsApp = () => {
        const lines = [
            `*${receipt.org_name}*`,
            `Receipt: ${receipt.invoice_number}`,
            `Date: ${new Date(receipt.created_at).toLocaleString("en-PK")}`,
            `Cashier: ${receipt.cashier_name}`,
            `Customer: ${receipt.customer_name}`,
            ``,
            ...receipt.items.map(
                (i) => `${i.product_name} x${i.quantity} = Rs.${Number(i.line_total).toLocaleString()}`
            ),
            ``,
            `Subtotal: Rs.${Number(receipt.subtotal).toLocaleString()}`,
            receipt.discount_amount > 0 ? `Discount: -Rs.${Number(receipt.discount_amount).toLocaleString()}` : "",
            receipt.tax_amount > 0 ? `Tax: Rs.${Number(receipt.tax_amount).toLocaleString()}` : "",
            `*TOTAL: Rs.${Number(receipt.total_amount).toLocaleString()}*`,
            `Paid: Rs.${Number(receipt.amount_received).toLocaleString()}`,
            receipt.change_amount > 0 ? `Change: Rs.${Number(receipt.change_amount).toLocaleString()}` : "",
            ``,
            `Thank you for shopping! 🙏`,
        ]
            .filter(Boolean)
            .join("\n");

        window.open(`https://wa.me/?text=${encodeURIComponent(lines)}`, "_blank");
    };

    const date = new Date(receipt.created_at).toLocaleString("en-PK", {
        dateStyle: "medium",
        timeStyle: "short",
    });

    return (
        <>
            {/* Print-only styles */}
            <style>{`
        @media print {
          body > *:not(#receipt-print-root) { display: none !important; }
          #receipt-print-root { display: block !important; }
          .receipt-content { width: 80mm; margin: 0; font-family: 'Courier New', monospace; font-size: 11px; }
          .no-print { display: none !important; }
        }
      `}</style>

            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm">
                    {/* Modal header */}
                    <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800 no-print">
                        <h2 className="font-semibold text-gray-900 dark:text-white">Sale Complete 🎉</h2>
                        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                            <X size={18} />
                        </button>
                    </div>

                    {/* Receipt body */}
                    <div id="receipt-print-root" className="receipt-content px-5 py-4 font-mono text-sm">
                        <div className="text-center mb-3">
                            <p className="font-bold text-base">{receipt.org_name}</p>
                            <p className="text-gray-500 text-xs mt-0.5">{date}</p>
                            <p className="text-gray-500 text-xs">{receipt.invoice_number}</p>
                            <div className="border-b-2 border-dashed border-gray-300 my-2" />
                            <p className="text-xs">Cashier: {receipt.cashier_name}</p>
                            <p className="text-xs">Customer: {receipt.customer_name}</p>
                        </div>

                        <div className="border-b border-dashed border-gray-300 mb-2" />

                        {/* Items */}
                        {receipt.items.map((item) => (
                            <div key={item.id} className="flex justify-between text-xs mb-1">
                                <div className="flex-1 pr-2">
                                    <p className="font-medium">{item.product_name}</p>
                                    <p className="text-gray-500">
                                        {item.quantity} × Rs.{Number(item.unit_price).toLocaleString()}
                                        {item.discount_percent > 0 && ` (-${item.discount_percent}%)`}
                                    </p>
                                </div>
                                <p className="font-medium">Rs.{Number(item.line_total).toLocaleString()}</p>
                            </div>
                        ))}

                        <div className="border-t border-dashed border-gray-300 mt-2 pt-2 space-y-0.5 text-xs">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>Rs.{Number(receipt.subtotal).toLocaleString()}</span>
                            </div>
                            {receipt.discount_amount > 0 && (
                                <div className="flex justify-between text-green-600">
                                    <span>Discount</span>
                                    <span>-Rs.{Number(receipt.discount_amount).toLocaleString()}</span>
                                </div>
                            )}
                            {receipt.tax_amount > 0 && (
                                <div className="flex justify-between">
                                    <span>GST</span>
                                    <span>Rs.{Number(receipt.tax_amount).toLocaleString()}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-bold text-sm pt-1 border-t border-gray-300">
                                <span>TOTAL</span>
                                <span>Rs.{Number(receipt.total_amount).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Paid ({receipt.payment_method})</span>
                                <span>Rs.{Number(receipt.amount_received).toLocaleString()}</span>
                            </div>
                            {receipt.change_amount > 0 && (
                                <div className="flex justify-between font-medium">
                                    <span>Change</span>
                                    <span>Rs.{Number(receipt.change_amount).toLocaleString()}</span>
                                </div>
                            )}
                        </div>

                        <div className="text-center mt-3 text-xs text-gray-500">
                            <p>Thank you for your purchase!</p>
                            <p>Powered by DualKhata ERP</p>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="px-5 pb-5 grid grid-cols-3 gap-2.5 no-print">
                        <button
                            onClick={handlePrint}
                            className="flex flex-col items-center gap-1.5 py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors"
                        >
                            <Printer size={20} />
                            Print
                        </button>
                        <button
                            onClick={handleWhatsApp}
                            className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-green-500 hover:bg-green-600 text-white text-xs font-medium transition-colors"
                        >
                            <MessageCircle size={20} />
                            WhatsApp
                        </button>
                        <button
                            onClick={onNewSale}
                            className="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-medium transition-colors"
                        >
                            <ShoppingCart size={20} />
                            New Sale
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
