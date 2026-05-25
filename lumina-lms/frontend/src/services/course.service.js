import api from './api';

class CourseService {
  async getCourses(params = {}) {
    const response = await api.get('/courses/', { params });
    return response.data;
  }

  async getCourseBySlug(slug) {
    const response = await api.get(`/courses/${slug}/`);
    return response.data;
  }

  async getFeaturedCourses() {
    const response = await api.get('/courses/featured/');
    return response.data;
  }

  async getBestsellers() {
    const response = await api.get('/courses/bestsellers/');
    return response.data;
  }

  async getCategories() {
    const response = await api.get('/courses/categories/');
    return response.data;
  }

  async addToWishlist(slug) {
    const response = await api.post(`/courses/${slug}/add_to_wishlist/`);
    return response.data;
  }

  async removeFromWishlist(slug) {
    const response = await api.delete(`/courses/${slug}/remove_from_wishlist/`);
    return response.data;
  }

  async getWishlist() {
    const response = await api.get('/courses/wishlist/');
    return response.data;
  }

  async addReview(courseId, reviewData) {
    const response = await api.post('/courses/reviews/', {
      course: courseId,
      ...reviewData,
    });
    return response.data;
  }

  async searchCourses(query) {
    const response = await api.get('/courses/', {
      params: { search: query },
    });
    return response.data;
  }
}

export default new CourseService();