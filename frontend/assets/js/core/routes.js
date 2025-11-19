/**
 * Routes Configuration - Define all application routes
 * SOLID: Single Responsibility - route definitions only
 */

(function() {
  'use strict';

  const routes = [
    {
      path: '/',
      name: 'home',
      public: true,
      transition: 'fade'
    },
    {
      path: '/index.html',
      name: 'home',
      public: true,
      transition: 'fade'
    },
    {
      path: '/search.html',
      name: 'search',
      public: true,
      transition: 'slide'
    },
    {
      path: '/product-detail.html',
      name: 'product-detail',
      public: true,
      transition: 'slide'
    },
    {
      path: '/occasions.html',
      name: 'occasions',
      public: true,
      transition: 'fade'
    },
    {
      path: '/about.html',
      name: 'about',
      public: true,
      transition: 'fade'
    },
    {
      path: '/viewall.html',
      name: 'viewall',
      public: true,
      transition: 'fade'
    },
    {
      path: '/cart.html',
      name: 'cart',
      requiresAuth: true,
      transition: 'slide'
    },
    {
      path: '/checkout.html',
      name: 'checkout',
      requiresAuth: true,
      transition: 'slide'
    },
    {
      path: '/profile.html',
      name: 'profile',
      requiresAuth: true,
      transition: 'fade'
    },
    {
      path: '/admin.html',
      name: 'admin',
      requiresAuth: true,
      requiresAdmin: true,
      transition: 'fade'
    },
    {
      path: '/admin-order.html',
      name: 'admin-order',
      requiresAuth: true,
      requiresAdmin: true,
      transition: 'fade'
    },
    {
      path: '/login.html',
      name: 'login',
      public: true,
      transition: 'fade'
    },
    {
      path: '/signup.html',
      name: 'signup',
      public: true,
      transition: 'fade'
    },
    {
      path: '/ubahsandi.html',
      name: 'ubahsandi',
      requiresAuth: true,
      transition: 'fade'
    }
  ];

  // Export routes
  if (typeof window !== 'undefined') {
    window.ROUTES = routes;
  }
})();

