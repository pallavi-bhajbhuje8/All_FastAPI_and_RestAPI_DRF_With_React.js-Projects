export const CATEGORIES = [
  { value: 'backpack', label: 'Backpacks' },
  { value: 'messenger', label: 'Messenger Bags' },
  { value: 'laptop', label: 'Laptop Bags' },
  { value: 'trolley', label: 'Trolley Bags' },
  { value: 'lunch', label: 'Lunch Bags' },
  { value: 'accessories', label: 'Accessories' },
]

export const COLORS = [
  { value: 'red', label: 'Red', hex: '#FF4444' },
  { value: 'blue', label: 'Blue', hex: '#4169E1' },
  { value: 'yellow', label: 'Yellow', hex: '#FFD700' },
  { value: 'green', label: 'Green', hex: '#10B981' },
  { value: 'pink', label: 'Pink', hex: '#EC4899' },
  { value: 'purple', label: 'Purple', hex: '#8B5CF6' },
  { value: 'black', label: 'Black', hex: '#2D2D2D' },
]

export const SIZES = [
  { value: 'small', label: 'Small (Kids)' },
  { value: 'medium', label: 'Medium (Teens)' },
  { value: 'large', label: 'Large (Adults)' },
]

export const ORDER_STATUS = {
  pending: { label: 'Pending', color: 'bg-yellow-500' },
  confirmed: { label: 'Confirmed', color: 'bg-blue-500' },
  processing: { label: 'Processing', color: 'bg-purple-500' },
  shipped: { label: 'Shipped', color: 'bg-indigo-500' },
  delivered: { label: 'Delivered', color: 'bg-green-500' },
  cancelled: { label: 'Cancelled', color: 'bg-red-500' },
  refunded: { label: 'Refunded', color: 'bg-gray-500' },
}

export const PAYMENT_STATUS = {
  pending: { label: 'Pending', color: 'bg-yellow-500' },
  paid: { label: 'Paid', color: 'bg-green-500' },
  failed: { label: 'Failed', color: 'bg-red-500' },
  refunded: { label: 'Refunded', color: 'bg-gray-500' },
}