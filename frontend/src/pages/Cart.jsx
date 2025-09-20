import { Link } from 'react-router-dom'
import { useState } from 'react'
import api from '../utils/api'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import {
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  ShoppingBag
} from 'lucide-react'

const Cart = () => {
  const { cart, updateCartItem, removeFromCart, getCartTotal, getCartItemCount, clearCart } = useCart()
  const { isAuthenticated } = useAuth()
  const [shippingZone, setShippingZone] = useState('inside')
  const [placing, setPlacing] = useState(false)

  if (getCartItemCount() === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <ShoppingBag className="h-24 w-24 text-gray-400 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
            <p className="text-gray-600 mb-8">Looks like you haven't added any shoes to your cart yet.</p>
            <Link to="/shop" className="btn btn-primary btn-lg">
              Start Shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
          <p className="text-gray-600">{getCartItemCount()} items in your cart</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.map((item) => (
              <div key={item._id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-center space-x-4">
                  {/* Product Image */}
                  <div className="w-24 h-24 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    {item.shoe?.images?.[0] ? (
                      <img
                        src={item.shoe.images[0]}
                        alt={item.shoe.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-2xl">👟</span>
                      </div>
                    )}
                  </div>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {item.shoe?.name || 'Unknown Product'}
                    </h3>
                    <p className="text-gray-600 mb-2">{item.shoe?.brand || 'Unknown Brand'}</p>
                    <p className="text-sm text-gray-500">Size: {item.size}</p>
                  </div>

                  {/* Price and Controls */}
                  <div className="flex flex-col items-end space-y-4">
                    <div className="text-right">
                      <p className="text-lg font-semibold text-gray-900">
                        ${item.shoe?.price || 0}
                      </p>
                      <p className="text-sm text-gray-500">
                        ${(item.shoe?.price || 0) * item.quantity} total
                      </p>
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => updateCartItem(item._id, Math.max(1, item.quantity - 1))}
                        className="p-1 border border-gray-300 rounded hover:bg-gray-50"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateCartItem(item._id, item.quantity + 1)}
                        className="p-1 border border-gray-300 rounded hover:bg-gray-50"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeFromCart(item._id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Order Summary</h2>

              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Delivery Area</label>
                  <select value={shippingZone} onChange={(e) => setShippingZone(e.target.value)} className="input w-full">
                    <option value="inside">Inside Dhaka (৳60)</option>
                    <option value="outside">Outside Dhaka (৳100)</option>
                  </select>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">৳{getCartTotal().toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">৳{shippingZone === 'inside' ? 60 : 100}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-medium">৳0</span>
                </div>
                <div className="border-t pt-4">
                  <div className="flex justify-between text-lg font-semibold">
                    <span>Total</span>
                    <span>৳{(getCartTotal() + (shippingZone === 'inside' ? 60 : 100)).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {isAuthenticated ? (
                <div className="space-y-3">
                  <button disabled={placing} onClick={async () => {
                    try {
                      setPlacing(true)
                      const items = cart.map(i => ({ shoeId: i.shoe?._id || i.shoe, quantity: i.quantity, size: i.size }))
                      const useProfileAddress = true
                      const payload = { items, shippingAddress: { street: 'Unknown Street', city: 'Dhaka', state: 'Dhaka', zipCode: '00000', country: 'BD' }, paymentMethod: 'cash', shippingZone, useProfileAddress }
                      await api.post('/orders', payload)
                      clearCart()
                      alert('Order placed!')
                    } catch (err) {
                      alert(err.response?.data?.message || 'Failed to place order')
                    } finally {
                      setPlacing(false)
                    }
                  }} className="w-full btn btn-primary btn-lg disabled:opacity-50">
                    {placing ? 'Placing…' : 'Place Order'}
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </button>
                  <Link
                    to="/shop"
                    className="w-full btn btn-outline btn-lg"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  <Link
                    to="/login"
                    className="w-full btn btn-primary btn-lg"
                  >
                    Login to Checkout
                  </Link>
                  <Link
                    to="/register"
                    className="w-full btn btn-outline btn-lg"
                  >
                    Create Account
                  </Link>
                  <Link
                    to="/shop"
                    className="w-full btn btn-secondary btn-lg"
                  >
                    Continue Shopping
                  </Link>
                </div>
              )}

              {/* Promo Code */}
              <div className="mt-6 pt-6 border-t">
                <h3 className="text-sm font-medium text-gray-900 mb-2">Promo Code</h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter code"
                    className="flex-1 input text-sm"
                  />
                  <button className="btn btn-outline btn-sm">
                    Apply
                  </button>
                </div>
              </div>

              {/* Security Info */}
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <div className="w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs">✓</span>
                  </div>
                  <span>Secure checkout with SSL encryption</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
