import { useState } from 'react'
import { useQuery } from 'react-query'
import api from '../utils/api'
import { useAuth } from '../contexts/AuthContext'
import { Download } from 'lucide-react'

const AdminDashboard = () => {
    const { user } = useAuth()
    const [form, setForm] = useState({
        name: '', brand: '', description: '', price: '', category: 'sneakers', gender: 'unisex', condition: 'new',
        sizes: [{ size: '9', stock: 10 }], colors: [{ name: 'Default', hex: '#000000' }], images: [], shop: ''
    })
    const [uploading, setUploading] = useState(false)

    const { data: orders } = useQuery(
        'admin-orders',
        () => api.get('/orders/admin').then(res => res.data),
        { enabled: user?.role === 'admin' }
    )

    if (user?.role !== 'admin') {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
                    <p className="text-gray-600">You need to be an admin to access this page.</p>
                </div>
            </div>
        )
    }

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0]
        if (!file) return
        setUploading(true)
        const data = new FormData()
        data.append('file', file)
        try {
            const res = await api.post('/uploads/image', data, { headers: { 'Content-Type': 'multipart/form-data' } })
            setForm(prev => ({ ...prev, images: [...prev.images, res.data.url] }))
        } finally {
            setUploading(false)
        }
    }

    const handleCreate = async (e) => {
        e.preventDefault()
        const payload = {
            ...form,
            price: Number(form.price)
        }
        await api.post('/shoes/admin', payload)
        setForm({ name: '', brand: '', description: '', price: '', category: 'sneakers', gender: 'unisex', condition: 'new', sizes: [{ size: '9', stock: 10 }], colors: [{ name: 'Default', hex: '#000000' }], images: [], shop: '' })
        alert('Product created')
    }

    const downloadInvoice = (orderId) => {
        window.open(`/api/orders/admin/${orderId}/invoice`, '_blank')
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
                    <p className="text-gray-600">Manage products and orders</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Add Product</h2>
                            <form onSubmit={handleCreate} className="space-y-4">
                                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Name" className="input w-full" />
                                <input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} placeholder="Brand" className="input w-full" />
                                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" className="input w-full" />
                                <input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder="Price" className="input w-full" />
                                <input value={form.shop} onChange={e => setForm({ ...form, shop: e.target.value })} placeholder="Seller User Id (shop)" className="input w-full" />
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input w-full">
                                        <option value="sneakers">Sneakers</option>
                                        <option value="formal">Formal</option>
                                        <option value="casual">Casual</option>
                                        <option value="sports">Sports</option>
                                        <option value="boots">Boots</option>
                                        <option value="sandals">Sandals</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label className="text-sm text-gray-600">Gender</label>
                                        <select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })} className="input w-full">
                                            <option value="unisex">Unisex</option>
                                            <option value="men">Men</option>
                                            <option value="women">Women</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-600">Condition</label>
                                        <select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} className="input w-full">
                                            <option value="new">New</option>
                                            <option value="used">Used</option>
                                            <option value="refurbished">Refurbished</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Images</label>
                                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                                    <div className="flex gap-2 mt-2 flex-wrap">
                                        {form.images.map(url => (
                                            <img key={url} src={url} alt="img" className="w-16 h-16 rounded object-cover border" />
                                        ))}
                                    </div>
                                </div>
                                <button type="submit" className="btn btn-primary w-full">Create Product</button>
                            </form>
                        </div>
                    </div>
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Orders</h2>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-2 text-left text-sm text-gray-600">Order</th>
                                            <th className="px-4 py-2 text-left text-sm text-gray-600">Customer</th>
                                            <th className="px-4 py-2 text-left text-sm text-gray-600">Total</th>
                                            <th className="px-4 py-2 text-left text-sm text-gray-600">Date</th>
                                            <th className="px-4 py-2 text-left text-sm text-gray-600">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y">
                                        {orders?.map(order => (
                                            <tr key={order._id}>
                                                <td className="px-4 py-2 text-sm">#{order._id.slice(-8)}</td>
                                                <td className="px-4 py-2 text-sm">{order.user?.name} ({order.user?.email})</td>
                                                <td className="px-4 py-2 text-sm font-semibold">${order.totalAmount.toFixed(2)}</td>
                                                <td className="px-4 py-2 text-sm">{new Date(order.createdAt).toLocaleString()}</td>
                                                <td className="px-4 py-2 text-sm">
                                                    <button onClick={() => downloadInvoice(order._id)} className="btn btn-outline btn-xs inline-flex items-center">
                                                        <Download className="h-3 w-3 mr-1" /> Invoice
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AdminDashboard


