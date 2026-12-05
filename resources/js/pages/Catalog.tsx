import React, { useState, useEffect, useMemo } from 'react';
import { Head, useForm, router } from '@inertiajs/react';

interface ModifierOption {
    id: number;
    name: string;
    extra_price: number;
    is_available: boolean;
}

interface ModifierGroup {
    id: number;
    name: string;
    is_required: boolean;
    max_select: number;
    options: ModifierOption[];
}

interface Menu {
    id: number;
    name: string;
    description: string | null;
    price: number;
    image_url: string | null;
    is_available: boolean;
    modifier_groups: ModifierGroup[];
}

interface Category {
    id: number;
    name: string;
    menus: Menu[];
}

interface Props {
    categories: Category[];
}

const Catalog = ({ categories }: Props) => {
    const [selectedCategory, setSelectedCategory] = useState<number | null>(
        categories.length > 0 ? categories[0].id : null
    );
    const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
    const [cart, setCart] = useState<any[]>([]);

    // Simple Cart Logic
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(price);
    };

    const addToCart = (menu: Menu, modifiers: any, quantity: number) => {
        setCart([...cart, { ...menu, modifiers, quantity }]);
        setSelectedMenu(null);
    };

    const handleCheckout = () => {
        router.post('/orders', {
            customer_name: 'Pelanggan', // Should be from a form
            order_type: 'dine_in',
            table_id: null,
            payment_method: 'cash',
            items: cart.map(item => ({
                menu_id: item.id,
                quantity: item.quantity,
                selected_modifiers: item.modifiers,
                notes: ''
            }))
        });
    };

    return (
        <div className="min-h-screen bg-[#FFFBF7] text-[#1C1417] font-sans pb-32">
            <Head title="Katalog Menu" />
            
            {/* Header */}
            <header className="sticky top-0 z-30 bg-[#FFFBF7]/80 backdrop-blur-md border-b border-[#EFE4DF] px-4 py-3 flex items-center justify-between">
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-[#D91B5C] uppercase tracking-wider">Meja</span>
                    <span className="text-xl font-extrabold tracking-tight">TA-01</span>
                </div>
                <div className="flex bg-[#F7EFEA] rounded-pill p-1">
                    <button className="px-4 py-1.5 rounded-pill text-sm font-bold bg-white shadow-sm text-[#D91B5C]">Dine In</button>
                    <button className="px-4 py-1.5 rounded-pill text-sm font-bold text-[#6E5D64]">Takeaway</button>
                </div>
            </header>

            {/* Categories */}
            <nav className="sticky top-[65px] z-20 bg-[#FFFBF7] py-4 px-4 overflow-x-auto whitespace-nowrap scrollbar-hide flex gap-2">
                {categories.map(cat => (
                    <button
                        key={cat.id}
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`px-5 py-2 rounded-pill text-sm font-extrabold transition-all duration-140 active:scale-94 ${
                            selectedCategory === cat.id
                                ? 'bg-[#D91B5C] text-white shadow-md'
                                : 'bg-white border border-[#EFE4DF] text-[#6E5D64]'
                        }`}
                    >
                        {cat.name}
                    </button>
                ))}
            </nav>

            {/* Menu Grid */}
            <main className="px-4 mt-2">
                {categories.filter(c => selectedCategory === null || c.id === selectedCategory).map(category => (
                    <div key={category.id} className="mb-8">
                        <h2 className="text-lg font-extrabold mb-4 px-1">{category.name}</h2>
                        <div className="grid grid-cols-2 gap-4">
                            {category.menus.map(menu => (
                                <button
                                    key={menu.id}
                                    onClick={() => menu.is_available && setSelectedMenu(menu)}
                                    disabled={!menu.is_available}
                                    className={`relative flex flex-col text-left bg-white rounded-md border border-[#EFE4DF] overflow-hidden shadow-sm transition-all duration-140 hover:scale-[1.02] active:scale-96 ${
                                        !menu.is_available ? 'opacity-60 grayscale' : ''
                                    }`}
                                >
                                    <div className="aspect-square bg-[#F7EFEA] overflow-hidden">
                                        {menu.image_url ? (
                                            <img src={menu.image_url} alt={menu.name} className="w-full h-full object-cover transition-transform duration-200 hover:scale-110" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-[#EFE4DF]">
                                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-3 flex flex-col grow">
                                        <h3 className="font-bold text-[0.9375rem] leading-tight mb-1 line-clamp-2">{menu.name}</h3>
                                        <div className="mt-auto">
                                            <span className="font-extrabold text-[#D91B5C] text-sm">{formatPrice(menu.price)}</span>
                                        </div>
                                    </div>
                                    {!menu.is_available && (
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
                                            <span className="bg-[#2B1E24] text-white text-[10px] font-black px-2 py-1 rounded-sm uppercase tracking-tighter">Habis</span>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </main>

            {/* Modifier Sheet */}
            {selectedMenu && (
                <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C1417]/45 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-md rounded-t-lg shadow-2xl animate-in slide-in-from-bottom duration-220 flex flex-col max-h-[90vh]">
                        <div className="p-4 border-b border-[#EFE4DF] flex justify-between items-center">
                            <h3 className="text-lg font-extrabold">{selectedMenu.name}</h3>
                            <button onClick={() => setSelectedMenu(null)} className="p-2 -mr-2 text-[#6E5D64] hover:text-[#1C1417]">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        <div className="overflow-y-auto p-4 space-y-6">
                            {selectedMenu.modifier_groups.map(group => (
                                <div key={group.id}>
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="font-extrabold text-[#2B1E24]">{group.name}</h4>
                                        {group.is_required && <span className="bg-[#F59E0B]/10 text-[#F59E0B] text-[10px] font-bold px-2 py-0.5 rounded-pill uppercase">Wajib</span>}
                                    </div>
                                    <div className="space-y-2">
                                        {group.options.map(option => (
                                            <label key={option.id} className="flex items-center justify-between p-3 rounded-md border border-[#EFE4DF] active:bg-[#F7EFEA] transition-colors">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-sm">{option.name}</span>
                                                    {option.extra_price > 0 && <span className="text-xs text-[#6E5D64] font-medium">+ {formatPrice(option.extra_price)}</span>}
                                                </div>
                                                <input type="radio" name={`group-${group.id}`} className="w-5 h-5 accent-[#D91B5C]" />
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-[#EFE4DF] bg-[#FFFBF7]">
                            <button 
                                onClick={() => addToCart(selectedMenu, {}, 1)}
                                className="w-full bg-[#D91B5C] text-white py-4 rounded-pill font-black active:scale-94 transition-transform shadow-lg shadow-[#D91B5C]/20"
                            >
                                Tambah ke Keranjang — {formatPrice(selectedMenu.price)}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Cart Bar */}
            {cartCount > 0 && (
                <div className="fixed bottom-6 left-4 right-4 z-40 animate-in slide-in-from-bottom duration-300">
                    <button 
                        onClick={handleCheckout}
                        className="w-full bg-[#2B1E24] text-white rounded-pill p-1.5 flex items-center shadow-xl border border-white/10 active:scale-[0.98] transition-transform"
                    >
                        <div className="bg-[#D91B5C] w-10 h-10 rounded-pill flex items-center justify-center font-black text-sm ml-1 shadow-inner">
                            {cartCount}
                        </div>
                        <div className="flex flex-col items-start ml-4 text-left">
                            <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest leading-none mb-0.5">Keranjang</span>
                            <span className="text-sm font-black uppercase tracking-tight">Checkout Pesanan</span>
                        </div>
                        <div className="ml-auto mr-5 flex flex-col items-end">
                            <span className="text-base font-black">{formatPrice(cartTotal)}</span>
                        </div>
                    </button>
                </div>
            )}
        </div>
    );
};

export default Catalog;
