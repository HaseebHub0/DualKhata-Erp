import React, { useState, useEffect } from 'react';
import { Package, Plus, Upload, Filter, Search, MoreHorizontal, LayoutGrid, List } from 'lucide-react';
import inventoryApi from '../../api/inventoryApi';
import ProductTable from './ProductTable';
import ProductModal from './ProductModal';
import { toast } from 'react-hot-toast'; // Assuming toast is available

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]);
    const [units, setUnits] = useState([]);

    // Filters & Search
    const [search, setSearch] = useState('');
    const [filters, setFilters] = useState({
        category: '',
        brand: '',
        stock_status: ''
    });

    useEffect(() => {
        fetchProducts();
        fetchMetadata();
    }, [filters]); // Refetch on filter change

    const fetchProducts = async () => {
        setIsLoading(true);
        try {
            const { data } = await inventoryApi.getProducts({ ...filters, search });
            setProducts(data.results || data);
        } catch (error) {
            toast.error('Failed to load products');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchMetadata = async () => {
        try {
            const [catRes, brandRes, unitRes] = await Promise.all([
                inventoryApi.getCategories(),
                inventoryApi.getBrands(),
                inventoryApi.getUnits()
            ]);
            setCategories(catRes.data.results || catRes.data);
            setBrands(brandRes.data.results || brandRes.data);
            setUnits(unitRes.data.results || unitRes.data);
        } catch (err) {
            console.error('Metadata fetch error', err);
        }
    };

    const handleSave = async (formData) => {
        try {
            if (selectedProduct) {
                await inventoryApi.updateProduct(selectedProduct.id, formData);
                toast.success('Product updated');
            } else {
                await inventoryApi.createProduct(formData);
                toast.success('Product created');
            }
            setIsModalOpen(false);
            fetchProducts();
        } catch (err) {
            toast.error('Could not save product');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this product?')) return;
        try {
            await inventoryApi.deleteProduct(id);
            toast.success('Product deleted');
            fetchProducts();
        } catch (err) {
            toast.error('Delete failed');
        }
    };

    const handleToggleStatus = async (id) => {
        const product = products.find(p => p.id === id);
        try {
            await inventoryApi.updateProduct(id, { is_active: !product.is_active });
            fetchProducts();
        } catch (err) {
            toast.error('Status update failed');
        }
    };

    const handleExport = async () => {
        try {
            const response = await inventoryApi.exportProducts();
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'products.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            toast.error('Export failed');
        }
    };

    const handleImport = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.csv';
        input.onchange = async (e) => {
            const file = e.target.files[0];
            if (file) {
                try {
                    toast.loading('Importing products...');
                    await inventoryApi.importProducts(file);
                    toast.dismiss();
                    toast.success('Import successful');
                    fetchProducts();
                } catch (err) {
                    toast.dismiss();
                    toast.error('Import failed');
                }
            }
        };
        input.click();
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-brand-50 dark:bg-brand-900/20 rounded-2xl text-brand-600 dark:text-brand-400">
                        <Package size={28} />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Products</h1>
                        <p className="text-sm text-gray-500">Manage your items, variants, and base pricing</p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => { setSelectedProduct(null); setIsModalOpen(true); }}
                        className="flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-brand-500/30 hover:-translate-y-0.5"
                    >
                        <Plus size={20} />
                        <span>Add Product</span>
                    </button>
                </div>
            </div>

            {/* Quick stats / summary if needed could go here */}

            {/* Main Content */}
            <ProductTable
                products={products}
                isLoading={isLoading}
                onEdit={(p) => { setSelectedProduct(p); setIsModalOpen(true); }}
                onDelete={handleDelete}
                onToggleStatus={handleToggleStatus}
                onExport={handleExport}
                onImport={handleImport}
                onSearch={setSearch}
            />

            <ProductModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSave}
                product={selectedProduct}
                categories={categories}
                brands={brands}
                units={units}
            />
        </div>
    );
}
