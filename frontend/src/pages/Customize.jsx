import { Palette } from 'lucide-react'

const Customize = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
          <Palette className="h-16 w-16 text-gray-400 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Customization</h1>
          <p className="text-gray-600 mb-8">This feature is coming soon. Stay tuned!</p>
          <div className="inline-flex items-center px-4 py-2 rounded-lg bg-gray-100 text-gray-700 text-sm">
            🚧 Under development
          </div>
        </div>
      </div>
    </div>
  )
}

export default Customize
