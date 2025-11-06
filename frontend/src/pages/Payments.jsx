import { useEffect, useState } from 'react'
import { paymentService } from '../services/api'
import toast from 'react-hot-toast'

const Payments = () => {
  const [packages, setPackages] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedProvider, setSelectedProvider] = useState('stripe')

  useEffect(() => {
    fetchPackages()
  }, [])

  const fetchPackages = async () => {
    try {
      const response = await paymentService.getPackages()
      setPackages(response.data.packages)
    } catch (error) {
      toast.error('Failed to load packages')
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async (packageName) => {
    try {
      const response = await paymentService.createPayment(packageName, selectedProvider)
      
      if (selectedProvider === 'stripe') {
        // For Stripe, redirect to payment page or use Stripe Elements
        // In production, integrate Stripe.js properly
        toast.info('Stripe payment integration - redirect to payment form')
        // Example: window.location.href = `/payments/stripe/${response.data.paymentId}`
      } else if (selectedProvider === 'mercadopago') {
        // Redirect to MercadoPago
        window.location.href = response.data.initPoint
      }
    } catch (error) {
      toast.error('Failed to process payment')
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
      </div>
    )
  }

  const packageNames = ['small', 'medium', 'large', 'enterprise']

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Purchase Credits</h1>

      {/* Provider Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Payment Provider
        </label>
        <div className="flex space-x-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="provider"
              value="stripe"
              checked={selectedProvider === 'stripe'}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="mr-2"
            />
            Stripe
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="provider"
              value="mercadopago"
              checked={selectedProvider === 'mercadopago'}
              onChange={(e) => setSelectedProvider(e.target.value)}
              className="mr-2"
            />
            MercadoPago
          </label>
        </div>
      </div>

      {/* Packages */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {packageNames.map((packageName) => {
          const packageData = packages[packageName]
          if (!packageData) return null

          return (
            <div
              key={packageName}
              className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2 capitalize">
                {packageName}
              </h3>
              <div className="mb-4">
                <p className="text-3xl font-bold text-primary-600">
                  ${packageData.price}
                </p>
                <p className="text-sm text-gray-500">
                  {packageData.credits} credits
                </p>
              </div>
              <button
                onClick={() => handlePurchase(packageName)}
                className="w-full px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-primary-600 hover:bg-primary-700"
              >
                Purchase
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Payments
