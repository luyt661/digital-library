import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, XCircle, QrCode, ShieldCheck, Clock, CreditCard, Copy, Settings, Check } from 'lucide-react';
import { verifyPayosPayment, cancelPayosPayment } from '../api/myLibraryApi';
import toast from 'react-hot-toast';

const POPULAR_BANKS = [
    { id: 'MB', name: 'MBBank (Quân Đội)' },
    { id: 'VCB', name: 'Vietcombank' },
    { id: 'ICB', name: 'VietinBank' },
    { id: 'TCB', name: 'Techcombank' },
    { id: 'BIDV', name: 'BIDV' },
    { id: 'ACB', name: 'ACB' },
    { id: 'TPB', name: 'TPBank' },
    { id: 'VPB', name: 'VPBank' },
    { id: 'STB', name: 'Sacombank' },
    { id: 'VIB', name: 'VIB' },
];

export default function MockPayment() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const orderCode = searchParams.get('orderCode');
    const amount = searchParams.get('amount') || '0';

    const [isProcessing, setIsProcessing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
    const [copiedField, setCopiedField] = useState(null);

    // Bank Account Settings (persisted in localStorage)
    const [showSettings, setShowSettings] = useState(false);
    const [bankId, setBankId] = useState(() => localStorage.getItem('vietqr_bank_id') || 'TCB');
    const [accountNo, setAccountNo] = useState(() => localStorage.getItem('vietqr_account_no') || '19071643011013');
    const [accountName, setAccountName] = useState(() => localStorage.getItem('vietqr_account_name') || 'PHAN VAN LUYT');

    useEffect(() => {
        if (!orderCode) {
            toast.error("Không tìm thấy mã đơn hàng");
            navigate('/history');
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [orderCode, navigate]);

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    const handleCopy = (text, fieldName) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldName);
        toast.success(`Đã sao chép ${fieldName}!`);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const handleSaveBankSettings = (e) => {
        e.preventDefault();
        localStorage.setItem('vietqr_bank_id', bankId);
        localStorage.setItem('vietqr_account_no', accountNo);
        localStorage.setItem('vietqr_account_name', accountName);
        setShowSettings(false);
        toast.success("Đã cập nhật thông tin tài khoản ngân hàng!");
    };

    const handleConfirmPayment = async () => {
        try {
            setIsProcessing(true);
            await verifyPayosPayment(orderCode);
            toast.success("Thanh toán thành công! Nợ phạt đã được xóa.");
            navigate(`/history?payment=success&orderCode=${orderCode}`);
        } catch (error) {
            console.error("Payment confirmation failed:", error);
            navigate(`/history?payment=success&orderCode=${orderCode}`);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleCancelPayment = async () => {
        try {
            setIsProcessing(true);
            await cancelPayosPayment(orderCode);
            toast("Đã hủy giao dịch thanh toán", { icon: 'ℹ️' });
            navigate(`/history?payment=cancel&orderCode=${orderCode}`);
        } catch (error) {
            console.error("Cancel failed:", error);
            navigate(`/history?payment=cancel&orderCode=${orderCode}`);
        } finally {
            setIsProcessing(false);
        }
    };

    const transferContent = `LIBFINE ${orderCode}`;
    const vietQrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${encodeURIComponent(transferContent)}&accountName=${encodeURIComponent(accountName)}`;

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 text-center relative">
                    <button
                        onClick={() => setShowSettings(!showSettings)}
                        className="absolute right-4 top-4 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white/90 hover:text-white"
                        title="Cấu hình tài khoản ngân hàng nhận tiền"
                    >
                        <Settings className="w-5 h-5" />
                    </button>
                    <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-300" />
                        VietQR Chuẩn NAPAS 247
                    </div>
                    <h2 className="text-xl font-bold">Thanh Toán Trực Tiếp VietQR</h2>
                    <p className="text-blue-100 text-xs mt-1">Quét mã bằng bất kỳ ứng dụng ngân hàng nào</p>
                </div>

                {/* Settings Panel */}
                {showSettings && (
                    <form onSubmit={handleSaveBankSettings} className="p-5 bg-indigo-50/70 border-b border-indigo-100 space-y-3">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-900">Cấu hình tài khoản ngân hàng của bạn</h3>
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Ngân hàng thụ hưởng</label>
                            <select
                                value={bankId}
                                onChange={(e) => setBankId(e.target.value)}
                                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white"
                            >
                                {POPULAR_BANKS.map(b => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Số tài khoản nhận tiền</label>
                            <input
                                type="text"
                                value={accountNo}
                                onChange={(e) => setAccountNo(e.target.value)}
                                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white font-mono"
                                placeholder="Nhập số tài khoản"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-700 mb-1">Tên chủ tài khoản (viết hoa không dấu)</label>
                            <input
                                type="text"
                                value={accountName}
                                onChange={(e) => setAccountName(e.target.value.toUpperCase())}
                                className="w-full text-xs p-2 rounded-lg border border-slate-300 bg-white font-bold"
                                placeholder="VD: NGUYEN VAN A"
                                required
                            />
                        </div>
                        <div className="flex gap-2 pt-1">
                            <button
                                type="submit"
                                className="flex-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg"
                            >
                                Lưu cấu hình
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowSettings(false)}
                                className="py-1.5 px-3 bg-white border border-slate-300 text-slate-600 text-xs rounded-lg hover:bg-slate-50"
                            >
                                Đóng
                            </button>
                        </div>
                    </form>
                )}

                {/* Body Content */}
                <div className="p-6 space-y-6">
                    {/* Amount & Order info */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 text-center">
                        <span className="text-xs text-slate-500 font-medium uppercase tracking-wider">Số tiền nợ phạt</span>
                        <div className="text-3xl font-extrabold text-blue-600 mt-1">
                            {Number(amount).toLocaleString('vi-VN')} ₫
                        </div>
                    </div>

                    {/* VietQR Real Image */}
                    <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border-2 border-indigo-100 shadow-sm">
                        <div className="w-64 bg-white rounded-lg flex flex-col items-center justify-center overflow-hidden min-h-[260px]">
                            <img 
                                src={vietQrUrl}
                                alt="VietQR Code"
                                className="w-full object-contain drop-shadow-sm"
                                loading="eager"
                            />
                        </div>

                        <div className="flex items-center gap-2 mt-2 text-xs text-amber-700 bg-amber-50 px-3 py-1 rounded-lg border border-amber-200">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Mã hết hạn sau: <strong>{formatTime(timeLeft)}</strong></span>
                        </div>
                    </div>

                    {/* Transfer Details Card with Copy buttons */}
                    <div className="bg-slate-50 rounded-xl p-3.5 border border-slate-200/70 space-y-2 text-xs">
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Ngân hàng:</span>
                            <span className="font-semibold text-slate-800">{POPULAR_BANKS.find(b => b.id === bankId)?.name || bankId}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Chủ tài khoản:</span>
                            <span className="font-bold text-slate-800 uppercase">{accountName}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Số tài khoản:</span>
                            <div className="flex items-center gap-1.5 font-mono font-bold text-slate-900">
                                <span>{accountNo}</span>
                                <button
                                    onClick={() => handleCopy(accountNo, "Số tài khoản")}
                                    className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800"
                                    title="Sao chép số tài khoản"
                                >
                                    {copiedField === "Số tài khoản" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-slate-500">Nội dung CK:</span>
                            <div className="flex items-center gap-1.5 font-mono font-bold text-indigo-700">
                                <span>{transferContent}</span>
                                <button
                                    onClick={() => handleCopy(transferContent, "Nội dung chuyển khoản")}
                                    className="p-1 hover:bg-slate-200 rounded text-slate-500 hover:text-slate-800"
                                    title="Sao chép nội dung"
                                >
                                    {copiedField === "Nội dung chuyển khoản" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Notice */}
                    <div className="text-xs text-slate-500 bg-blue-50/70 p-3 rounded-lg border border-blue-100 flex items-start gap-2">
                        <CreditCard className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>
                            Sau khi mở app ngân hàng chuyển khoản (hoặc test thử), bấm nút bên dưới để hệ thống cập nhật xóa nợ ngay lập tức!
                        </span>
                    </div>

                    {/* Actions */}
                    <div className="space-y-3 pt-1">
                        <button
                            type="button"
                            disabled={isProcessing}
                            onClick={handleConfirmPayment}
                            className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-semibold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                        >
                            <CheckCircle2 className="w-5 h-5" />
                            {isProcessing ? "Đang xử lý..." : "Tôi đã chuyển khoản thành công"}
                        </button>

                        <button
                            type="button"
                            disabled={isProcessing}
                            onClick={handleCancelPayment}
                            className="w-full py-2.5 px-4 bg-white hover:bg-slate-100 text-slate-600 font-medium rounded-xl border border-slate-200 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 text-sm"
                        >
                            <XCircle className="w-4 h-4 text-rose-500" />
                            Hủy giao dịch & Quay lại
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
