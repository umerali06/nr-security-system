// Shopping Cart Functionality
class ShoppingCart {
    constructor() {
        this.loadCart();
        this.updateCartDisplay();
        this.bindEvents();
        console.log('ShoppingCart initialized with items:', this.items);
    }

    loadCart() {
        try {
            const savedCart = localStorage.getItem('cart');
            if (savedCart) {
                this.items = JSON.parse(savedCart);
                console.log('Cart loaded from localStorage:', this.items);
            } else {
                this.items = [];
                console.log('No cart found in localStorage, starting with empty cart');
            }
        } catch (error) {
            console.error('Error loading cart from localStorage:', error);
            this.items = [];
        }
    }

    addItem(product) {
        const existingItem = this.items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.items.push({ ...product, quantity: 1 });
        }
        this.saveCart();
        this.updateCartDisplay();
        this.showCartNotification();
    }

    removeItem(productId) {
        console.log('Removing item:', productId);
        console.log('Items before removal:', this.items);
        
        this.items = this.items.filter(item => item.id !== productId);
        
        console.log('Items after removal:', this.items);
        
        this.saveCart();
        this.updateCartDisplay();
        
        // Refresh the cart modal if it's open
        const cartModal = document.getElementById('cartModal');
        if (cartModal && cartModal.style.display === 'block') {
            this.openCartModal(); // Refresh the modal content
        }
    }

    updateQuantity(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            item.quantity = quantity;
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                this.saveCart();
                this.updateCartDisplay();
            }
        }
    }

    clearCart() {
        console.log('Clearing cart');
        this.items = [];
        this.saveCart();
        this.updateCartDisplay();
        
        // Refresh the cart modal if it's open
        const cartModal = document.getElementById('cartModal');
        if (cartModal && cartModal.style.display === 'block') {
            this.openCartModal(); // Refresh the modal content
        }
    }

    saveCart() {
        try {
            localStorage.setItem('cart', JSON.stringify(this.items));
            console.log('Cart saved to localStorage:', this.items);
        } catch (error) {
            console.error('Error saving cart to localStorage:', error);
        }
    }

    updateCartDisplay() {
        const cartCount = document.querySelector('.cart-count');
        const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
        
        if (cartCount) {
            cartCount.textContent = totalItems;
            console.log('Cart count updated to:', totalItems);
        } else {
            console.error('Cart count element not found');
        }
    }

    showCartNotification() {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.innerHTML = `
            <i class="fas fa-check"></i>
            <span>Item added to cart!</span>
        `;
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 15px 20px;
            border-radius: 5px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1500;
            animation: slideInRight 0.3s ease;
        `;

        document.body.appendChild(notification);

        // Remove notification after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }

    bindEvents() {
        // Use a simpler approach with direct event binding
        document.addEventListener('click', (e) => {
            console.log('Click event:', e.target);
            
            // Cart link click
            if (e.target.closest('.cart-link')) {
                e.preventDefault();
                console.log('Cart link clicked');
                this.openCartModal();
                return;
            }
            
            // Close modal button
            if (e.target.classList.contains('close')) {
                console.log('Close button clicked');
                this.closeCartModal();
                return;
            }
            
            // Proceed to inquiry button
            if (e.target.id === 'proceedToInquiry') {
                console.log('Proceed button clicked');
                this.openInquiryModal();
                return;
            }
            
            // Remove item button
            if (e.target.closest('.remove-item')) {
                const button = e.target.closest('.remove-item');
                const itemId = button.dataset.itemId;
                console.log('Remove item clicked:', itemId);
                if (itemId) {
                    this.removeItem(itemId);
                }
                return;
            }
            
            // Close modal when clicking outside
            if (e.target.id === 'cartModal') {
                console.log('Clicked outside modal');
                this.closeCartModal();
                return;
            }
        });
    }

    openCartModal() {
        console.log('Opening cart modal, items:', this.items);
        const cartModal = document.getElementById('cartModal');
        const cartItems = document.getElementById('cartItems');
        const cartEmpty = document.getElementById('cartEmpty');
        const proceedBtn = document.getElementById('proceedToInquiry');

        if (!cartModal) {
            console.error('Cart modal not found');
            return;
        }

        if (this.items.length === 0) {
            cartItems.style.display = 'none';
            cartEmpty.style.display = 'block';
            proceedBtn.style.display = 'none';
        } else {
            cartItems.style.display = 'block';
            cartEmpty.style.display = 'none';
            proceedBtn.style.display = 'block';

            cartItems.innerHTML = this.items.map(item => `
                <div class="cart-item">
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p>${item.description}</p>
                    </div>
                    <div class="cart-item-price">
                        $${item.price}
                        <button class="remove-item" data-item-id="${item.id}">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>
            `).join('');
        }

        cartModal.style.display = 'block';
        console.log('Cart modal opened');
    }

    closeCartModal() {
        console.log('Closing cart modal');
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.style.display = 'none';
            console.log('Cart modal closed');
        }
    }
}

// Inquiry Form Functionality
class InquiryForm {
    constructor() {
        this.bindEvents();
    }

    bindEvents() {
        // Use event delegation for inquiry modal events
        document.addEventListener('click', (e) => {
            // Close inquiry modal button
            if (e.target.classList.contains('close') && e.target.closest('#inquiryModal')) {
                console.log('Inquiry modal close clicked');
                this.closeInquiryModal();
            }
            
            // Close modal when clicking outside
            if (e.target.id === 'inquiryModal') {
                console.log('Inquiry modal outside click');
                this.closeInquiryModal();
            }
        });

        // Form submission event
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'inquiryForm') {
                console.log('Inquiry form submitted');
                e.preventDefault();
                this.submitForm();
            }
        });
    }

    openInquiryModal() {
        console.log('Opening inquiry modal');
        const inquiryModal = document.getElementById('inquiryModal');
        const selectedItemsDisplay = document.getElementById('selectedItemsDisplay');

        if (!inquiryModal) {
            console.error('Inquiry modal not found');
            return;
        }

        // Close cart modal
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
            cartModal.style.display = 'none';
        }

        // Display selected items
        if (window.cart && window.cart.items.length > 0) {
            selectedItemsDisplay.innerHTML = window.cart.items.map(item => `
                <div style="background: #f8f9fa; padding: 10px; margin: 5px 0; border-radius: 5px;">
                    <strong>${item.name}</strong> - $${item.price} (Qty: ${item.quantity})
                </div>
            `).join('');
        } else {
            selectedItemsDisplay.innerHTML = '<p style="color: #666; font-style: italic;">No items selected</p>';
        }

        inquiryModal.style.display = 'block';
        console.log('Inquiry modal opened');
    }

    closeInquiryModal() {
        console.log('Closing inquiry modal');
        const inquiryModal = document.getElementById('inquiryModal');
        if (inquiryModal) {
            inquiryModal.style.display = 'none';
            console.log('Inquiry modal closed');
        }
    }

    submitForm() {
        console.log('Submitting inquiry form');
        const form = document.getElementById('inquiryForm');
        if (!form) {
            console.error('Inquiry form not found');
            return;
        }

        const formData = new FormData(form);
        const data = Object.fromEntries(formData);

        // Add cart items to form data
        if (window.cart) {
            data.selectedItems = window.cart.items;
        }

        // Simulate form submission
        console.log('Form submitted:', data);

        // Show success toast
        this.showSuccessToast('Thank you for your inquiry! We will contact you soon to discuss your security needs.');
        
        // Clear form and cart
        form.reset();
        if (window.cart) {
            window.cart.clearCart();
        }

        // Close inquiry modal
        this.closeInquiryModal();
    }

    showSuccessToast(message) {
        // Create toast element
        const toast = document.createElement('div');
        toast.className = 'success-toast';
        toast.innerHTML = `
            <div class="toast-content">
                <i class="fas fa-check-circle"></i>
                <span>${message}</span>
            </div>
            <button class="toast-close" onclick="this.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        // Add styles
        toast.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: linear-gradient(135deg, #28a745 0%, #20c997 100%);
            color: white;
            padding: 20px 25px;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            z-index: 2000;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            min-width: 350px;
            max-width: 500px;
            animation: slideInRight 0.4s ease;
            border-left: 4px solid #fff;
        `;

        // Add to page
        document.body.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.style.animation = 'slideOutRight 0.4s ease';
                setTimeout(() => {
                    if (toast.parentElement) {
                        toast.remove();
                    }
                }, 400);
            }
        }, 5000);
    }

    showThankYouModal() {
        const thankYouModal = document.getElementById('thankYouModal');
        thankYouModal.style.display = 'block';

        // Add one-time event listener for this modal instance
        const handleClose = (e) => {
            if ((e.target.classList.contains('close') && e.target.closest('#thankYouModal')) || 
                e.target === thankYouModal) {
                thankYouModal.style.display = 'none';
                document.removeEventListener('click', handleClose);
            }
        };

        document.addEventListener('click', handleClose);
    }
}

// Product Data
const products = {
    residential: [
        {
            id: 'res-1',
            name: 'Basic Home Security Package',
            description: 'Complete home security with 4 cameras, motion sensors, and mobile app',
            price: 299,
            category: 'residential'
        },
        {
            id: 'res-2',
            name: 'Premium Home Security Package',
            description: 'Advanced home security with 8 cameras, smart locks, and 24/7 monitoring',
            price: 599,
            category: 'residential'
        },
        {
            id: 'res-3',
            name: 'Smart Home Integration',
            description: 'Complete smart home automation with security integration',
            price: 899,
            category: 'residential'
        }
    ],
    commercial: [
        {
            id: 'com-1',
            name: 'Small Business Security',
            description: 'Essential security for small businesses with 6 cameras and access control',
            price: 799,
            category: 'commercial'
        },
        {
            id: 'com-2',
            name: 'Medium Business Security',
            description: 'Comprehensive security for medium businesses with 12 cameras and advanced monitoring',
            price: 1499,
            category: 'commercial'
        },
        {
            id: 'com-3',
            name: 'Enterprise Security Solution',
            description: 'Complete enterprise security with unlimited cameras and dedicated monitoring',
            price: 2999,
            category: 'commercial'
        }
    ],
    accessories: [
        {
            id: 'acc-1',
            name: 'Additional Camera',
            description: 'High-definition security camera with night vision',
            price: 99,
            category: 'accessories'
        },
        {
            id: 'acc-2',
            name: 'Smart Door Lock',
            description: 'Keyless entry with mobile app control and guest access',
            price: 199,
            category: 'accessories'
        },
        {
            id: 'acc-3',
            name: 'Motion Sensor',
            description: 'Wireless motion sensor with instant alerts',
            price: 49,
            category: 'accessories'
        }
    ]
};

// Add to Cart Function
function addToCart(productId, category) {
    const product = products[category].find(p => p.id === productId);
    if (product) {
        cart.addItem(product);
    }
}

// Mobile Navigation
function toggleMobileNav() {
    const navMenu = document.querySelector('.nav-menu');
    const hamburger = document.querySelector('.hamburger');
    
    navMenu.classList.toggle('active');
    hamburger.classList.toggle('active');
}

// Single Page Application Navigation
class SPANavigation {
    constructor() {
        this.init();
    }

    init() {
        // Handle navigation clicks
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (link && link.hostname === window.location.hostname && link.pathname.endsWith('.html')) {
                e.preventDefault();
                this.navigate(link.pathname);
            }
        });

        // Handle browser back/forward buttons
        window.addEventListener('popstate', (e) => {
            if (e.state) {
                this.loadPage(e.state.path);
            }
        });
    }

    navigate(path) {
        // Update URL without page refresh
        history.pushState({ path: path }, '', path);
        this.loadPage(path);
    }

    async loadPage(path) {
        try {
            // Show loading indicator
            this.showLoading();

            // Fetch the new page content
            const response = await fetch(path);
            const html = await response.text();

            // Parse the HTML
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');

            // Extract the main content (everything inside body)
            const newContent = doc.body.innerHTML;

            // Replace the current page content
            document.body.innerHTML = newContent;

            // Reinitialize scripts and components
            this.reinitializePage();

            // Hide loading indicator
            this.hideLoading();

            console.log('Page loaded:', path);
        } catch (error) {
            console.error('Error loading page:', error);
            // Fallback to regular navigation
            window.location.href = path;
        }
    }

    showLoading() {
        // Create loading overlay
        const loading = document.createElement('div');
        loading.id = 'page-loading';
        loading.innerHTML = `
            <div style="
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(255, 255, 255, 0.9);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 9999;
                backdrop-filter: blur(5px);
            ">
                <div style="
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 20px 40px;
                    border-radius: 10px;
                    font-size: 18px;
                    font-weight: 600;
                ">
                    <i class="fas fa-spinner fa-spin" style="margin-right: 10px;"></i>
                    Loading...
                </div>
            </div>
        `;
        document.body.appendChild(loading);
    }

    hideLoading() {
        const loading = document.getElementById('page-loading');
        if (loading) {
            loading.remove();
        }
    }

    reinitializePage() {
        // Scroll to top of page when new page loads
        window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'smooth'
        });

        // Reinitialize cart and inquiry form
        if (window.cart) {
            window.cart.updateCartDisplay();
        }

        // Reinitialize mobile navigation
        const hamburger = document.querySelector('.hamburger');
        if (hamburger) {
            hamburger.addEventListener('click', toggleMobileNav);
        }

        // Reinitialize smooth scrolling
        this.initSmoothScrolling();

        // Reinitialize animations
        this.initAnimations();

        // Reinitialize hero image loading
        this.initHeroImage();

        console.log('Page reinitialized and scrolled to top');
    }

    initSmoothScrolling() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const href = this.getAttribute('href');
                if (href && href.length > 1) {
                    const target = document.querySelector(href);
                    if (target) {
                        target.scrollIntoView({
                            behavior: 'smooth',
                            block: 'start'
                        });
                    }
                }
            });
        });
    }

    initAnimations() {
        // Add animation classes for scroll effects
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        // Observe elements for animation
        document.querySelectorAll('.service-card, .feature').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    initHeroImage() {
        // Fix hero image loading
        const heroImage = document.querySelector('.hero-image img');
        if (heroImage) {
            heroImage.addEventListener('error', function() {
                this.style.display = 'none';
                const placeholder = this.nextElementSibling;
                if (placeholder) {
                    placeholder.style.display = 'flex';
                }
            });
        }
    }
}

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Check localStorage support
    if (typeof(Storage) !== "undefined") {
        console.log('localStorage is supported');
    } else {
        console.error('localStorage is not supported in this browser');
    }

    // Initialize SPA navigation
    window.spaNavigation = new SPANavigation();

    // Initialize cart and inquiry form
    window.cart = new ShoppingCart();
    window.inquiryForm = new InquiryForm();

    // Debug: Log that everything is initialized
    console.log('Cart and InquiryForm initialized');
    console.log('Current cart items:', window.cart.items);

    // Initialize initial page components
    window.spaNavigation.initSmoothScrolling();
    window.spaNavigation.initAnimations();
    window.spaNavigation.initHeroImage();

    // Bind mobile navigation
    const hamburger = document.querySelector('.hamburger');
    if (hamburger) {
        hamburger.addEventListener('click', toggleMobileNav);
    }
});

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .cart-notification {
        display: flex;
        align-items: center;
        gap: 10px;
    }

    .cart-notification i {
        font-size: 18px;
    }
`;
document.head.appendChild(style);
