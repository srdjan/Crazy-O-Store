/* App Controllers */

/**
 * Sanitizes user input to prevent XSS attacks
 * @param {string} input - The input string to sanitize
 * @returns {string} Sanitized string
 */
function sanitizeInput(input) {
  if (typeof input !== 'string') {
    return '';
  }

  // Remove HTML tags and dangerous characters
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
}

/**
 * Validates phone ID format
 * @param {string} phoneId - The phone ID to validate
 * @returns {boolean} True if valid, false otherwise
 */
function isValidPhoneId(phoneId) {
  if (!phoneId || typeof phoneId !== 'string') {
    return false;
  }
  // Phone IDs should be alphanumeric with hyphens, max 100 chars
  return /^[a-z0-9-]{1,100}$/i.test(phoneId);
}

//PhoneCatCtrl.$inject = ['$route'];
function PhoneCatCtrl($route) {
  var self = this;

  $route.when('/home',
              {template: 'partials/home.html',   controller: HomeCtrl});
  $route.when('/phones',
              {template: 'partials/phone-list.html',   controller: PhoneListCtrl});
  $route.when('/phones/:phoneId',
              {template: 'partials/phone-detail.html', controller: PhoneDetailCtrl});
  $route.otherwise({redirectTo: '/home'});

  $route.onChange(function(){
    self.params = $route.current.params;
  });

  $route.parent(this);
}

//HomeCtrl
function HomeCtrl() {
  var self = this;
}

//PhoneListCtrl.$inject = ['Phone'];
function PhoneListCtrl(Phone_) {
  var self = this;

  // Initialize state
  self.orderProp = 'age';
  self.phones = [];
  self.isLoading = true;
  self.error = null;
  self.searchQuery = '';

  // Sanitize search query
  self.sanitizeQuery = function() {
    if (self.searchQuery) {
      self.searchQuery = sanitizeInput(self.searchQuery);
    }
  };

  // Load phones with error handling
  try {
    self.phones = Phone_.query(
      function success(data) {
        self.isLoading = false;
        self.error = null;
      },
      function error(response) {
        self.isLoading = false;
        self.error = 'Failed to load phones. Please try again later.';
        console.error('Error loading phones:', response);
      }
    );
  } catch (e) {
    self.isLoading = false;
    self.error = 'An unexpected error occurred.';
    console.error('Exception loading phones:', e);
  }
}

//PhoneDetailCtrl.$inject = ['Phone'];
function PhoneDetailCtrl(Phone_) {
  var self = this;

  // Initialize state
  self.phone = null;
  self.mainImageUrl = '';
  self.isLoading = true;
  self.error = null;

  // Validate and sanitize phone ID
  var phoneId = self.params.phoneId;

  if (!isValidPhoneId(phoneId)) {
    self.isLoading = false;
    self.error = 'Invalid phone ID format.';
    console.error('Invalid phone ID:', phoneId);
    return;
  }

  // Load phone details with error handling
  try {
    self.phone = Phone_.get(
      {phoneId: phoneId},
      function success(phone) {
        self.isLoading = false;
        self.error = null;

        // Validate phone data
        if (phone && phone.images && phone.images.length > 0) {
          self.mainImageUrl = phone.images[0];
        } else {
          self.mainImageUrl = 'img/phones/default.jpg';
        }
      },
      function error(response) {
        self.isLoading = false;

        if (response.status === 404) {
          self.error = 'Phone not found.';
        } else {
          self.error = 'Failed to load phone details. Please try again later.';
        }

        console.error('Error loading phone:', response);
      }
    );
  } catch (e) {
    self.isLoading = false;
    self.error = 'An unexpected error occurred.';
    console.error('Exception loading phone:', e);
  }

  // Set the main image with validation
  self.setImage = function(imageUrl) {
    if (imageUrl && typeof imageUrl === 'string') {
      // Basic validation to ensure it's a relative path to our images
      if (imageUrl.startsWith('img/')) {
        self.mainImageUrl = imageUrl;
      }
    }
  };
}

