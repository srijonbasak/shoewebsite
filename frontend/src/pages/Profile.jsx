import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import api from '../utils/api'
import { User, Settings, ShoppingBag, Heart, LogOut, Star } from 'lucide-react'

const Profile = () => {
  const { user, logout } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('profile')
  const [addressForm, setAddressForm] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'BD',
    phone: ''
  })
  const [savingAddress, setSavingAddress] = useState(false)

  // Update form when user data changes
  useEffect(() => {
    if (user?.address) {
      setAddressForm({
        street: user.address.street || '',
        city: user.address.city || '',
        state: user.address.state || '',
        zipCode: user.address.zipCode || '',
        country: user.address.country || 'BD',
        phone: user.address.phone || ''
      })
    }
  }, [user?.address])

  const { data: orders } = useQuery(
    'user-orders',
    () => api.get('/orders').then(res => res.data),
    { enabled: !!user }
  )

  const reviewMutation = useMutation(
    ({ shoeId, rating, comment }) => api.post(`/shoes/${shoeId}/reviews`, { rating, comment }),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('user-orders')
        queryClient.invalidateQueries('product')
      }
    }
  )

  const saveAddressMutation = useMutation(
    (address) => api.put('/auth/me/address', address),
    {
      onSuccess: (response) => {
        queryClient.invalidateQueries('user-orders')
        // Update the user context with the new address
        if (response.data?.address) {
          // Force a re-render by updating the user object
          const updatedUser = { ...user, address: response.data.address }
          // This is a workaround - ideally we'd update the AuthContext
          window.location.reload()
        }
      }
    }
  )

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'orders', name: 'Orders', icon: ShoppingBag },
    { id: 'wishlist', name: 'Wishlist', icon: Heart },
    { id: 'settings', name: 'Settings', icon: Settings }
  ]

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in</h2>
          <p className="text-gray-600">You need to be logged in to view your profile.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{user.name}</h3>
                  <p className="text-sm text-gray-600">{user.email}</p>
                </div>
              </div>

              <nav className="space-y-2">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left transition-colors ${activeTab === tab.id
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-700 hover:bg-gray-50'
                      }`}
                  >
                    <tab.icon className="h-5 w-5" />
                    <span>{tab.name}</span>
                  </button>
                ))}
              </nav>

              <button
                onClick={logout}
                className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-left text-red-600 hover:bg-red-50 mt-6"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-lg shadow-sm p-6">
              {activeTab === 'profile' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Profile Information</h2>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={user.name}
                        className="input w-full"
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={user.email}
                        className="input w-full"
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Account Type
                      </label>
                      <input
                        type="text"
                        value={user.role?.charAt(0).toUpperCase() + user.role?.slice(1)}
                        className="input w-full"
                        readOnly
                      />
                    </div>

                    {user.shopName && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Shop Name
                        </label>
                        <input
                          type="text"
                          value={user.shopName}
                          className="input w-full"
                          readOnly
                        />
                      </div>
                    )}

                    {/* Address Section */}
                    <div className="col-span-2">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Address</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Street</label>
                          <input
                            type="text"
                            value={addressForm.street}
                            onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                            className="input w-full"
                            placeholder="Enter street address"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                          <input
                            type="text"
                            value={addressForm.city}
                            onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                            className="input w-full"
                            placeholder="Enter city"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                          <input
                            type="text"
                            value={addressForm.state}
                            onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                            className="input w-full"
                            placeholder="Enter state"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Zip Code</label>
                          <input
                            type="text"
                            value={addressForm.zipCode}
                            onChange={(e) => setAddressForm({ ...addressForm, zipCode: e.target.value })}
                            className="input w-full"
                            placeholder="Enter zip code"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Country</label>
                          <select
                            value={addressForm.country}
                            onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                            className="input w-full"
                          >
                            <option value="BD">Bangladesh</option>
                            <option value="US">United States</option>
                            <option value="UK">United Kingdom</option>
                            <option value="CA">Canada</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
                          <input
                            type="tel"
                            value={addressForm.phone}
                            onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                            className="input w-full"
                            placeholder="Enter phone number"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => saveAddressMutation.mutate(addressForm)}
                        disabled={savingAddress}
                        className="btn btn-primary mt-4"
                      >
                        {savingAddress ? 'Saving...' : 'Save Address'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Order History</h2>

                  {orders?.length > 0 ? (
                    <div className="space-y-4">
                      {orders.map((order) => (
                        <div key={order._id} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold">Order #{order._id.slice(-8)}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${order.orderStatus === 'delivered' ? 'bg-green-100 text-green-800' :
                              order.orderStatus === 'shipped' ? 'bg-blue-100 text-blue-800' :
                                order.orderStatus === 'processing' ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-gray-100 text-gray-800'
                              }`}>
                              {order.orderStatus}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                          <p className="font-semibold">${order.totalAmount.toFixed(2)}</p>

                          {/* Tracking steps */}
                          <div className="mt-4">
                            <div className="flex items-center text-sm text-gray-700 space-x-4">
                              <div className={`flex items-center ${['pending', 'processing', 'shipped', 'delivered'].indexOf(order.orderStatus) >= 0 ? 'text-primary-600' : 'text-gray-400'}`}>• Placed</div>
                              <div className={`flex items-center ${['processing', 'shipped', 'delivered'].indexOf(order.orderStatus) >= 0 ? 'text-primary-600' : 'text-gray-400'}`}>• Processing</div>
                              <div className={`flex items-center ${['shipped', 'delivered'].indexOf(order.orderStatus) >= 0 ? 'text-primary-600' : 'text-gray-400'}`}>• Shipped</div>
                              <div className={`flex items-center ${['delivered'].indexOf(order.orderStatus) >= 0 ? 'text-primary-600' : 'text-gray-400'}`}>• Delivered</div>
                            </div>
                          </div>

                          {/* Review after delivery */}
                          {order.orderStatus === 'delivered' && (
                            <div className="mt-4 border-t pt-4">
                              <h4 className="font-medium mb-2">Leave a review</h4>
                              {order.items?.map((it) => {
                                const shoe = it.shoe
                                const currentUserId = user?.id || user?._id
                                const hasReviewed = Array.isArray(shoe?.reviews) && shoe.reviews.some(r => {
                                  const reviewUserId = r.user?._id || r.user
                                  return reviewUserId && currentUserId && reviewUserId.toString() === currentUserId.toString()
                                })
                                return (
                                  <div key={shoe?._id || it.shoe}>
                                    {hasReviewed ? (
                                      <ReviewedRow item={it} currentUserId={currentUserId} />
                                    ) : (
                                      <ReviewRow item={it} mutate={reviewMutation} />
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <ShoppingBag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No orders yet</h3>
                      <p className="text-gray-600">You haven't placed any orders yet.</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Wishlist</h2>
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No items in wishlist</h3>
                    <p className="text-gray-600">Save items you love for later.</p>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Account Settings</h2>
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Change Password</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Current Password
                          </label>
                          <input
                            type="password"
                            className="input w-full"
                            placeholder="Enter current password"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            New Password
                          </label>
                          <input
                            type="password"
                            className="input w-full"
                            placeholder="Enter new password"
                          />
                        </div>
                      </div>
                      <button className="btn btn-primary mt-4">Update Password</button>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Notifications</h3>
                      <div className="space-y-3">
                        <label className="flex items-center">
                          <input type="checkbox" className="mr-3" defaultChecked />
                          <span className="text-sm text-gray-700">Email notifications</span>
                        </label>
                        <label className="flex items-center">
                          <input type="checkbox" className="mr-3" defaultChecked />
                          <span className="text-sm text-gray-700">Order updates</span>
                        </label>
                        <label className="flex items-center">
                          <input type="checkbox" className="mr-3" />
                          <span className="text-sm text-gray-700">Marketing emails</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile

// Inline component for review row
function ReviewRow({ item, mutate }) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const shoeId = item.shoe?._id || item.shoe
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1 mr-4">
        <div className="text-sm text-gray-900">{item.shoe?.brand} {item.shoe?.name}</div>
        <div className="text-xs text-gray-500">Size {item.size} · Qty {item.quantity}</div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="flex items-center">
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} onClick={() => setRating(n)} className={n <= rating ? 'text-yellow-500' : 'text-gray-300'}>
              <Star className="h-4 w-4" />
            </button>
          ))}
        </div>
        <input value={comment} onChange={e => setComment(e.target.value)} placeholder="Say something..." className="input text-sm" />
        <button onClick={() => mutate.mutate({ shoeId, rating, comment })} className="btn btn-primary btn-sm">Submit</button>
      </div>
    </div>
  )
}

function ReviewedRow({ item, currentUserId }) {
  const shoe = item.shoe || {}
  const myReview = Array.isArray(shoe.reviews) ? shoe.reviews.find(r => {
    const reviewUserId = r.user?._id || r.user
    return reviewUserId && currentUserId && reviewUserId.toString() === currentUserId.toString()
  }) : null
  const rating = myReview?.rating || 0
  return (
    <div className="flex items-center justify-between py-2">
      <div className="flex-1 mr-4">
        <div className="text-sm text-gray-900">{shoe.brand} {shoe.name}</div>
        <div className="text-xs text-gray-500">Size {item.size} · Qty {item.quantity}</div>
      </div>
      <div className="flex items-center space-x-2">
        <div className="flex items-center">
          {[1, 2, 3, 4, 5].map(n => (
            <span key={n} className={n <= rating ? 'text-yellow-500' : 'text-gray-300'}>
              <Star className="h-4 w-4" />
            </span>
          ))}
        </div>
        {myReview?.comment && <span className="text-sm text-gray-700">"{myReview.comment}"</span>}
      </div>
    </div>
  )
}
