import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import api from '../utils/api'
import toast from 'react-hot-toast'

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(false)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart()
    } else {
      // Load cart from localStorage for guest users
      const savedCart = localStorage.getItem('cart')
      if (savedCart) {
        setCart(JSON.parse(savedCart))
      }
    }
  }, [isAuthenticated])

  const fetchCart = async () => {
    try {
      setLoading(true)
      const response = await api.get('/cart')
      setCart(response.data)
    } catch (error) {
      console.error('Error fetching cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (shoeId, quantity, size) => {
    try {
      if (isAuthenticated) {
        const response = await api.post('/cart', {
          shoeId,
          quantity,
          size
        })
        setCart(response.data)
        toast.success('Added to cart!')
      } else {
        // For guest users, add to localStorage
        const newItem = {
          _id: Date.now().toString(),
          shoe: { _id: shoeId },
          quantity,
          size
        }
        const updatedCart = [...cart, newItem]
        setCart(updatedCart)
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        toast.success('Added to cart!')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add to cart')
    }
  }

  const updateCartItem = async (itemId, quantity) => {
    try {
      if (isAuthenticated) {
        const response = await api.put(`/cart/${itemId}`, { quantity })
        setCart(response.data)
        toast.success('Cart updated!')
      } else {
        const updatedCart = cart.map(item =>
          item._id === itemId ? { ...item, quantity } : item
        )
        setCart(updatedCart)
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        toast.success('Cart updated!')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update cart')
    }
  }

  const removeFromCart = async (itemId) => {
    try {
      if (isAuthenticated) {
        const response = await api.delete(`/cart/${itemId}`)
        setCart(response.data)
        toast.success('Item removed from cart!')
      } else {
        const updatedCart = cart.filter(item => item._id !== itemId)
        setCart(updatedCart)
        localStorage.setItem('cart', JSON.stringify(updatedCart))
        toast.success('Item removed from cart!')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove item')
    }
  }

  const clearCart = async () => {
    try {
      if (isAuthenticated) {
        await api.delete('/cart')
        setCart([])
        toast.success('Cart cleared!')
      } else {
        setCart([])
        localStorage.removeItem('cart')
        toast.success('Cart cleared!')
      }
    } catch (error) {
      toast.error('Failed to clear cart')
    }
  }

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = item.shoe?.price || 0
      return total + (price * item.quantity)
    }, 0)
  }

  const getCartItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const value = {
    cart,
    loading,
    addToCart,
    updateCartItem,
    removeFromCart,
    clearCart,
    getCartTotal,
    getCartItemCount
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
