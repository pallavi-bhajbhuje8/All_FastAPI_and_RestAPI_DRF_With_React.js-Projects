import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Plus, Edit, Trash2, Search, X } from 'lucide-react'
import { productService } from '../../services/products'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import ImageUpload from '../../components/common/ImageUpload'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import toast from 'react-hot-toast'

const AdminProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    original_price: '',
    category: '',
    brand: '',
    stock: '',
    images: [],
    features: [],
    colors: [],
    sizes: [],
    is_featured: false,
  })

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const data = await productService.getProducts({ limit: 100 })
      setProducts(data)
    } catch (error) {
      toast.error('Failed to fetch products')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const productData = {
        ...formData,
        price: parseFloat(formData.price),
        original_price: formData.original_price ? parseFloat(formData.original_price) : null,
        stock: parseInt(formData.stock),
        features: typeof formData.features === 'string' 
          ? formData.features.split(',').map(f => f.trim()).filter(f => f)
          : formData.features,
        colors: typeof formData.colors === 'string'
          ? formData.colors.split(',').map(c => c.trim()).filter(c => c)
          : formData.colors,
        sizes: typeof formData.sizes === 'string'
          ? formData.sizes.split(',').map(s => s.trim()).filter(s => s)
          : formData.sizes,
      }

      if (editingProduct) {
        await productService.updateProduct(editingProduct.id, productData)
        toast.success('Product updated successfully!')
      } else {
        await productService.createProduct(productData)
        toast.success('Product created successfully!')
      }

      setShowModal(false)
      resetForm()
      fetchProducts()
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to save product')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (product) => {
    setEditingProduct(product)
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      original_price: product.original_price?.toString() || '',
      category: product.category,
      brand: product.brand || '',
      stock: product.stock.toString(),
      images: product.images || [],
      features: product.features || [],
      colors: product.colors || [],
      sizes: product.sizes || [],
      is_featured: product.is_featured,
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return

    try {
      await productService.deleteProduct(id)
      toast.success('Product deleted successfully!')
      fetchProducts()
    } catch (error) {
      toast.error('Failed to delete product')
    }
  }

  const resetForm = () => {
    setEditingProduct(null)
    setFormData({
      name: '',
      description: '',
      price: '',
      original_price: '',
      category: '',
      brand: '',
      stock: '',
      images: [],
      features: [],
      colors: [],
      sizes: [],
      is_featured: false,
    })
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    })
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading && !showModal) return <LoadingSpinner fullScreen />

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-5xl font-bold">
            Manage <span className="text-gradient">Products</span>
          </h1>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="w-5 h-5 mr-2" />
            Add Product
          </Button>
        </div>

        <div className="mb-6">
          <Input
            placeholder="Search products..."
            icon={Search}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-200">
                <th className="text-left p-4">Image</th>
                <th className="text-left p-4">Name</th>
                <th className="text-left p-4">Category</th>
                <th className="text-left p-4">Price</th>
                <th className="text-left p-4">Stock</th>
                <th className="text-left p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((product) => (
                <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="p-4">
                    <img
                      src={product.images[0] || 'https://via.placeholder.com/100'}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded"
                    />
                  </td>
                  <td className="p-4 font-medium">{product.name}</td>
                  <td className="p-4">
                    <span className="badge badge-secondary">{product.category}</span>
                  </td>
                  <td className="p-4">
                    <div className="font-bold">₹{product.price}</div>
                    {product.original_price && (
                      <div className="text-xs text-gray-500 line-through">
                        ₹{product.original_price}
                      </div>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={product.stock > 10 ? 'text-green-600' : 'text-red-600'}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 hover:bg-blue-50 rounded text-blue-600"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 hover:bg-red-50 rounded text-red-600"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl max-w-4xl w-full my-8"
            >
              <div className="sticky top-0 bg-white border-b p-6 flex items-center justify-between rounded-t-2xl">
                <h2 className="font-display text-2xl font-bold">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false)
                    resetForm()
                  }}
                  className="p-2 hover:bg-gray-100 rounded-full"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
                <ImageUpload
                  images={formData.images}
                  onImagesChange={(images) => setFormData({ ...formData, images })}
                  maxImages={5}
                />

                <div className="pencil-divider"></div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    label="Product Name *"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Brand"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                  />
                  <Input
                    label="Category *"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Stock *"
                    name="stock"
                    type="number"
                    value={formData.stock}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Price *"
                    name="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Original Price"
                    name="original_price"
                    type="number"
                    step="0.01"
                    value={formData.original_price}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <label className="block font-medium mb-2">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    className="input min-h-[100px]"
                    rows="4"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <label className="block font-medium mb-2">Features (comma separated)</label>
                    <textarea
                      value={Array.isArray(formData.features) ? formData.features.join(', ') : formData.features}
                      onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                      className="input"
                      rows="3"
                      placeholder="Waterproof, Lightweight"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-2">Colors (comma separated)</label>
                    <textarea
                      value={Array.isArray(formData.colors) ? formData.colors.join(', ') : formData.colors}
                      onChange={(e) => setFormData({ ...formData, colors: e.target.value })}
                      className="input"
                      rows="3"
                      placeholder="Red, Blue, Green"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-2">Sizes (comma separated)</label>
                    <textarea
                      value={Array.isArray(formData.sizes) ? formData.sizes.join(', ') : formData.sizes}
                      onChange={(e) => setFormData({ ...formData, sizes: e.target.value })}
                      className="input"
                      rows="3"
                      placeholder="Small, Medium, Large"
                    />
                  </div>
                </div>

                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    name="is_featured"
                    checked={formData.is_featured}
                    onChange={handleChange}
                    className="w-5 h-5"
                  />
                  <span className="font-medium">Featured Product</span>
                </label>

                <div className="flex gap-4 sticky bottom-0 bg-white pt-4 border-t">
                  <Button type="submit" variant="primary" className="flex-1" loading={loading}>
                    {editingProduct ? 'Update Product' : 'Create Product'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowModal(false)
                      resetForm()
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminProducts