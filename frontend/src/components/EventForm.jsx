import { useForm, useFieldArray } from 'react-hook-form';
import { useState, useEffect } from 'react';

function EventForm({ initialData, onSubmit, isLoading, submitLabel = 'Create Event' }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control
  } = useForm({
    defaultValues: initialData || {
      title: '',
      description: '',
      category: '',
      location: '',
      startDate: '',
      endDate: '',
      image: '',
      tickets: []
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'tickets'
  });

  const [imagePreview, setImagePreview] = useState(initialData?.image || '');

  // Ensure dates are properly formatted when initialData changes
  useEffect(() => {
    if (initialData) {
      if (initialData.startDate) {
        setValue('startDate', initialData.startDate);
      }
      if (initialData.endDate) {
        setValue('endDate', initialData.endDate);
      }
    }
  }, [initialData, setValue]);
  
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imageError, setImageError] = useState('');
  const [showTicketForm, setShowTicketForm] = useState(false);

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setImageError('Please select an image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image size should be less than 5MB');
      return;
    }

    setImageError('');
    setUploadingImage(true);

    try {
      const formData = new FormData();
      formData.append('image', file);

      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/events/upload-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to upload image');
      }

      setValue('image', data.imageUrl);
      setImagePreview(data.imageUrl);
    } catch (error) {
      setImageError(error.message);
    } finally {
      setUploadingImage(false);
    }
  };

  const removeImage = () => {
    setValue('image', '');
    setImagePreview('');
    setImageError('');
  };

  const addTicketType = () => {
    append({
      name: '',
      description: '',
      price: '',
      quantity: '',
      type: 'general',
      saleDeadline: ''
    });
    setShowTicketForm(true);
  };

  const removeTicketType = (index) => {
    remove(index);
    if (fields.length === 1) {
      setShowTicketForm(false);
    }
  };

  const categories = [
    'Music',
    'Sports',
    'Arts',
    'Technology',
    'Business',
    'Food & Drink',
    'Health',
    'Education',
    'Entertainment',
    'Other'
  ];

  const ticketTypes = [
    'general',
    'vip',
    'early-bird',
    'student',
    'group',
    'premium'
  ];

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Event Details Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl flex items-center justify-center text-2xl">
            📝
          </div>
          <div>
            <h3 className="text-2xl font-black text-gray-900">Event Details</h3>
            <p className="text-sm text-gray-500">Basic information about your event</p>
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Event Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            {...register('title', {
              required: 'Title is required',
              minLength: { value: 3, message: 'Title must be at least 3 characters' },
              maxLength: { value: 100, message: 'Title must be less than 100 characters' }
            })}
            className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
            placeholder="Enter an exciting event title"
          />
          {errors.title && (
            <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
              <span>⚠️</span> {errors.title.message}
            </p>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            {...register('description', {
              required: 'Description is required',
              minLength: { value: 10, message: 'Description must be at least 10 characters' },
              maxLength: { value: 2000, message: 'Description must be less than 2000 characters' }
            })}
            rows="5"
            className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 resize-none transition-all"
            placeholder="Describe what makes your event special..."
          />
          {errors.description && (
            <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
              <span>⚠️</span> {errors.description.message}
            </p>
          )}
        </div>

        {/* Category and Location */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              {...register('category', { required: 'Category is required' })}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                <span>⚠️</span> {errors.category.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Location <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              {...register('location', {
                required: 'Location is required',
                minLength: { value: 3, message: 'Location must be at least 3 characters' }
              })}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
              placeholder="Where will it happen?"
            />
            {errors.location && (
              <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                <span>⚠️</span> {errors.location.message}
              </p>
            )}
          </div>
        </div>

        {/* Start Date and End Date */}
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              Start Date & Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              step="60"
              {...register('startDate', {
                required: 'Start date is required',
                validate: (value) => {
                  if (!value) return 'Start date is required';
                  
                  if (!initialData) {
                    const selectedDate = new Date(value);
                    const now = new Date();
                    if (selectedDate < now) {
                      return 'Start date must be in the future';
                    }
                  }
                  return true;
                }
              })}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
            />
            {errors.startDate && (
              <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                <span>⚠️</span> {errors.startDate.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
              End Date & Time <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              step="60"
              {...register('endDate', {
                required: 'End date is required',
                validate: (value) => {
                  if (!value) return 'End date is required';
                  
                  const startDate = watch('startDate');
                  if (!startDate) return true;
                  
                  const start = new Date(startDate);
                  const end = new Date(value);
                  
                  if (end <= start) {
                    return 'End date must be after start date';
                  }
                  return true;
                }
              })}
              className="w-full px-4 py-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
            />
            {errors.endDate && (
              <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
                <span>⚠️</span> {errors.endDate.message}
              </p>
            )}
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-bold text-gray-900 mb-2">
            Event Banner Image
          </label>
          
          {imagePreview ? (
            <div className="relative group">
              <img
                src={imagePreview}
                alt="Event banner preview"
                className="w-full h-80 object-cover rounded-2xl border-2 border-gray-200"
              />
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
                <button
                  type="button"
                  onClick={removeImage}
                  className="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-xl font-bold transition-all transform hover:scale-105"
                >
                  🗑️ Remove Image
                </button>
              </div>
            </div>
          ) : (
            <div className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center hover:border-orange-500 hover:bg-orange-50 transition-all cursor-pointer">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                id="image-upload"
                disabled={uploadingImage}
              />
              <label
                htmlFor="image-upload"
                className="cursor-pointer"
              >
                {uploadingImage ? (
                  <div className="text-gray-600">
                    <div className="relative w-16 h-16 mx-auto mb-4">
                      <div className="absolute inset-0 border-4 border-orange-200 rounded-full"></div>
                      <div className="absolute inset-0 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                    <p className="font-semibold">Uploading image...</p>
                  </div>
                ) : (
                  <div className="text-gray-600">
                    <div className="text-6xl mb-4">📷</div>
                    <p className="text-lg font-bold mb-2">Click to upload event banner</p>
                    <p className="text-sm text-gray-500">PNG, JPG up to 5MB</p>
                  </div>
                )}
              </label>
            </div>
          )}
          
          {imageError && (
            <p className="mt-2 text-sm text-red-500 flex items-center gap-1">
              <span>⚠️</span> {imageError}
            </p>
          )}
        </div>
      </div>

      {/* Ticket Types Section */}
      <div className="border-t-2 border-gray-200 pt-8 space-y-6">
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-xl flex items-center justify-center text-2xl">
              🎫
            </div>
            <div>
              <h3 className="text-2xl font-black text-gray-900">Ticket Types</h3>
              <p className="text-sm text-gray-500">Add different ticket options for your attendees</p>
            </div>
          </div>
          <button
            type="button"
            onClick={addTicketType}
            className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            + Add Ticket Type
          </button>
        </div>

        {fields.length > 0 && (
          <div className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="bg-gradient-to-br from-gray-50 to-white border-2 border-gray-200 rounded-2xl p-6 hover:border-orange-300 transition-all">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="font-black text-xl text-gray-900 flex items-center gap-2">
                    <span className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-lg flex items-center justify-center text-sm">
                      {index + 1}
                    </span>
                    Ticket Type #{index + 1}
                  </h4>
                  <button
                    type="button"
                    onClick={() => removeTicketType(index)}
                    className="px-4 py-2 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg font-semibold transition-all"
                  >
                    🗑️ Remove
                  </button>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Ticket Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      {...register(`tickets.${index}.name`, {
                        required: 'Ticket name is required'
                      })}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
                      placeholder="e.g., General Admission"
                    />
                    {errors.tickets?.[index]?.name && (
                      <p className="mt-1 text-sm text-red-500">{errors.tickets[index].name.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      {...register(`tickets.${index}.type`, {
                        required: 'Ticket type is required'
                      })}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
                    >
                      {ticketTypes.map((type) => (
                        <option key={type} value={type}>
                          {type.charAt(0).toUpperCase() + type.slice(1).replace('-', ' ')}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Price ($) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      {...register(`tickets.${index}.price`, {
                        required: 'Price is required',
                        min: { value: 0, message: 'Price must be positive' }
                      })}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
                      placeholder="0.00"
                    />
                    {errors.tickets?.[index]?.price && (
                      <p className="mt-1 text-sm text-red-500">{errors.tickets[index].price.message}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Total Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      {...register(`tickets.${index}.quantity`, {
                        required: 'Quantity is required',
                        min: { value: 1, message: 'Quantity must be at least 1' }
                      })}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
                      placeholder="100"
                    />
                    {errors.tickets?.[index]?.quantity && (
                      <p className="mt-1 text-sm text-red-500">{errors.tickets[index].quantity.message}</p>
                    )}
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Sale Deadline (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      {...register(`tickets.${index}.saleDeadline`)}
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 font-medium transition-all"
                    />
                    <p className="mt-1 text-xs text-gray-500">⏰ When should ticket sales end for this type?</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-bold text-gray-900 mb-2">
                      Description (Optional)
                    </label>
                    <textarea
                      {...register(`tickets.${index}.description`)}
                      rows="2"
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-gray-900 resize-none transition-all"
                      placeholder="Describe what's included with this ticket"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {fields.length === 0 && (
          <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-white border-2 border-dashed border-gray-300 rounded-2xl">
            <div className="text-7xl mb-4">🎫</div>
            <h4 className="text-xl font-bold text-gray-900 mb-2">No ticket types added yet</h4>
            <p className="text-gray-600 mb-6">Add ticket types to allow attendees to purchase tickets</p>
            <button
              type="button"
              onClick={addTicketType}
              className="px-8 py-4 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-xl font-bold transition-all shadow-lg hover:shadow-xl hover:scale-105"
            >
              + Add Your First Ticket Type
            </button>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex gap-4 pt-6 border-t-2 border-gray-200">
        <button
          type="submit"
          disabled={isLoading || uploadingImage}
          className="flex-1 py-5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white rounded-2xl font-black text-lg transition-all shadow-xl hover:shadow-2xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 hover:scale-105"
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              Creating Your Event...
            </span>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
}

export default EventForm;
