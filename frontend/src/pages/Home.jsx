import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import api from '../utils/api'
import heroImg from "../assets/WhatsApp Image 2025-09-10 at 23.26.32_8d31b5a7.jpg";
import { ArrowRight, Star, Truck, Shield, RotateCcw } from 'lucide-react'

const Home = () => {
  const { data: featuredShoes, isLoading } = useQuery(
    'featured-shoes',
    () => api.get('/shoes?limit=8&sortBy=rating&sortOrder=desc').then(res => res.data.shoes)
  )

  const features = [
    {
      icon: Truck,
      title: 'Free Shipping',
      description: 'Free shipping on orders over $100'
    },
    {
      icon: Shield,
      title: 'Secure Payment',
      description: '100% secure payment processing'
    },
    {
      icon: RotateCcw,
      title: 'Easy Returns',
      description: '30-day return policy'
    }
  ]

  const categories = [
    { name: 'Sneakers', image: '/api/placeholder/300/200', href: '/shop?category=sneakers' },
    { name: 'Formal', image: '/api/placeholder/300/200', href: '/shop?category=formal' },
    { name: 'Casual', image: '/api/placeholder/300/200', href: '/shop?category=casual' },
    { name: 'Sports', image: '/api/placeholder/300/200', href: '/shop?category=sports' }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Step into
                <span className="block text-yellow-300">Style</span>
              </h1>
              <p className="text-xl mb-8 text-primary-100">
                Discover the perfect pair of shoes that matches your personality and lifestyle.
                From casual sneakers to formal dress shoes, we have it all.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link
                  to="/shop"
                  className="btn btn-lg bg-white text-primary-600 hover:bg-gray-100 inline-flex items-center"
                >
                  Shop Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
                <Link
                  to="/customize"
                  className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600"
                >
                  Customize
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8">
                <div className="aspect-square bg-white/20 rounded-xl flex items-center justify-center">
                  <img src={heroImg} alt="Hero" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-primary-100 text-primary-600 rounded-full mb-4">
                  <feature.icon className="h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-gray-600">Find the perfect shoes for every occasion</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((category, index) => (
              <Link
                key={index}
                to={category.href}
                className="group relative overflow-hidden rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-square bg-gray-200 flex items-center justify-center">
                  <span className="text-4xl">👟</span>
                </div>
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent">
                  <h3 className="text-white font-semibold text-lg">{category.name}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
            <p className="text-gray-600">Handpicked shoes that our customers love</p>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, index) => (
                <div key={index} className="card animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-t-lg" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredShoes?.slice(0, 8).map((shoe) => (
                <Link
                  key={shoe._id}
                  to={`/product/${shoe._id}`}
                  className="group card hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                    {shoe.images?.[0] ? (
                      <img
                        src={shoe.images[0]}
                        alt={shoe.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-4xl">👟</span>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">
                      {shoe.name}
                    </h3>
                    <p className="text-sm text-gray-600 mb-2">{shoe.brand}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">
                          {shoe.rating?.toFixed(1) || '0.0'}
                        </span>
                      </div>
                      <span className="font-bold text-lg text-primary-600">
                        ${shoe.price}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/shop"
              className="btn btn-primary btn-lg inline-flex items-center"
            >
              View All Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Find Your Perfect Pair?</h2>
          <p className="text-xl text-primary-100 mb-8">
            Join thousands of satisfied customers who found their ideal shoes with us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/shop"
              className="btn btn-lg bg-white text-primary-600 hover:bg-gray-100"
            >
              Start Shopping
            </Link>
            <Link
              to="/compare"
              className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-primary-600"
            >
              Compare Shoes
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default Home
