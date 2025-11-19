// Prevent multiple executions
if (!window.__SEARCH_JS_EXECUTED__) {
  window.__SEARCH_JS_EXECUTED__ = true;
  
  function initSearchPage() {
    console.log('✅ search.js: Initializing search page');
    
    const defaultProducts = [
      { id: "rose-harmony", name: "Rose Harmony", category: "Birthday", stock: 15, price: 250000, img: "https://i.pinimg.com/1200x/68/a1/48/68a14894f37c6659176c61a20a57bb0d.jpg", sold: 90 },
      { id: "lily-blossom", name: "Lily Blossom", category: "Mother's Day", stock: 20, price: 275000, img: "https://i.pinimg.com/736x/99/e2/ab/99e2ab5199035c32e4a4b1f564e76d0c.jpg", sold: 100 },
      { id: "tulip-delight", name: "Tulip Delight", category: "Graduation", stock: 12, price: 300000, img: "https://i.pinimg.com/736x/bd/6a/ec/bd6aec14520f3b5763ac221063db719e.jpg", sold: 60},
      { id: "peony-grace", name: "Peony Grace", category: "Anniversary", stock: 18, price: 285000, img: "https://i.pinimg.com/736x/84/86/2b/84862b87ef673479e8487f2dd549c75e.jpg", sold: 110 },
      { id: "sunflower-joy", name: "Sunflower Joy", category: "Birthday", stock: 25, price: 260000, img: "https://i.pinimg.com/1200x/93/ab/8c/93ab8c4747d23016d3b6cbc1194c0a63.jpg", sold: 80 },
      { id: "daisy-charm", name: "Daisy Charm", category: "Birthday", stock: 30, price: 230000, img: "https://i.pinimg.com/736x/1e/df/fb/1edffbba617cbfe9c3576aead8e823ee.jpg", sold: 95 },
      { id: "orchid-dream", name: "Orchid Dream", category: "Just Because", stock: 10, price: 350000, img: "https://i.pinimg.com/1200x/14/2f/b2/142fb23313806b79364dd24c19447b8a.jpg", sold: 30},
      { id: "carnation-bliss", name: "Carnation Bliss", category: "Mother's Day", stock: 22, price: 240000, img: "https://i.pinimg.com/1200x/9e/71/1e/9e711e33e43ad8a805459c941bd8ff01.jpg", sold: 75 }
    ];

    // Try to get products from API if available
    let products = defaultProducts;
    
    function loadProducts() {
      if (typeof productService !== 'undefined' && productService) {
        productService.getAll().then(apiProducts => {
          console.log('🔍 API products received:', apiProducts);
          if (apiProducts && Array.isArray(apiProducts) && apiProducts.length > 0) {
            products = apiProducts;
            console.log('✅ Using API products:', products.length);
            performSearch();
          } else {
            console.log('⚠️ API returned empty array, using localStorage/default');
            loadFromStorage();
          }
        }).catch(err => {
          console.log("⚠️ API error, using localStorage/default:", err.message);
          loadFromStorage();
        });
      } else {
        console.log('⚠️ productService not available, using localStorage/default');
        loadFromStorage();
      }
    }
    
    function loadFromStorage() {
      const productsFromStorage = JSON.parse(localStorage.getItem("products") || "[]");
      products = (productsFromStorage && productsFromStorage.length > 0) 
        ? productsFromStorage 
        : defaultProducts;
      performSearch();
    }
    
    function getQueryFromURL() {
      // Get query from URL - try multiple methods
      const urlParams = new URLSearchParams(window.location.search);
      let query = urlParams.get("q");
      
      // Fallback: parse manually if URLSearchParams doesn't work
      if (!query && window.location.search) {
        const match = window.location.search.match(/[?&]q=([^&]*)/);
        if (match && match[1]) {
          try {
            query = decodeURIComponent(match[1]);
          } catch (e) {
            query = match[1];
          }
        }
      }
      
      return (query || '').trim();
    }
    
    function performSearch() {
      // Get original query FIRST before any processing
      const originalQuery = getQueryFromURL();
      const hasQuery = originalQuery && originalQuery.trim().length > 0;
      
      const searchTitle = document.getElementById("searchTitle");
      const searchGrid = document.getElementById("searchGrid");
      const searchInput = document.getElementById("searchInput");

      console.log('🔍 performSearch called');
      console.log('🔍 Full URL:', window.location.href);
      console.log('🔍 Search string:', window.location.search);
      console.log('🔍 Original query:', originalQuery);
      console.log('🔍 Has query:', hasQuery);
      console.log('🔍 Products available:', products.length);

      if (!searchTitle || !searchGrid) {
        console.warn('⚠️ Search elements not found, retrying...');
        setTimeout(performSearch, 100);
        return;
      }

      // Populate search input with current query
      if (searchInput && hasQuery) {
        searchInput.value = originalQuery;
      }

      // Only filter if we have a query
      let results = [];
      if (hasQuery) {
        const query = originalQuery.toLowerCase().trim();
        results = products.filter(p => {
        const name = (p.name || p.nama || '').toLowerCase();
        const id = (p.id || p.slug || '').toLowerCase();
        const category = (p.category || p.category_name || p.category_slug || '').toLowerCase();
          const description = (p.description || p.deskripsi || '').toLowerCase();
        const matches = name.includes(query) || id.includes(query) || category.includes(query) || description.includes(query);
        return matches;
      });
      }

      console.log('🔍 Search results:', results.length);
      console.log('🔍 Query was:', originalQuery);
      
      if (hasQuery) {
        searchTitle.textContent = `${results.length} Results for "${originalQuery}"`;
        
        if (results.length > 0) {
          searchGrid.innerHTML = results.map(p => `
            <a href="product-detail.html?id=${p.id || p.slug}" class="product-card">
              <div class="product-box">
                <img src="${p.img || p.image_url || p.gambar}" alt="${p.name || p.nama}">
              </div>
              <b>${p.name || p.nama}</b>
              <div>Rp. ${(p.price || p.harga || 0).toLocaleString("id-ID")}</div>
            </a>
          `).join("");
          console.log('✅ Results displayed:', results.length);
        } else {
          searchGrid.innerHTML = `<p style="grid-column: 1 / -1; text-align: center; padding: 40px; font-size: 18px; color: #666;">No results found for "${originalQuery}".</p>`;
          console.log('⚠️ No results found for query:', originalQuery);
        }
      } else {
        searchTitle.textContent = "No keyword entered.";
        searchGrid.innerHTML = '';
        console.log('⚠️ No keyword entered');
      }
    }
    
    function handleSearch() {
      const searchInput = document.getElementById("searchInput");
      if (!searchInput) {
        console.error('❌ Search input not found');
        return false;
      }
      
      const keyword = searchInput.value.trim();
      console.log('🔍 handleSearch called, keyword:', keyword);
      console.log('🔍 Keyword length:', keyword.length);
      console.log('🔍 Current URL:', window.location.href);
      
      if (keyword && keyword.length > 0) {
        const encodedKeyword = encodeURIComponent(keyword);
        // Use absolute path with query parameter
        const newUrl = `/search.html?q=${encodedKeyword}`;
        console.log('🔍 Navigating to:', newUrl);
        console.log('🔍 Encoded keyword:', encodedKeyword);
        console.log('🔍 Current origin:', window.location.origin);
        console.log('🔍 Current pathname:', window.location.pathname);
        console.log('🔍 Current search:', window.location.search);
        
        // Use assign instead of href to ensure proper navigation
        // This ensures the browser treats it as a new navigation
        try {
          window.location.assign(newUrl);
        } catch (e) {
          console.error('🔍 Error with assign, using href:', e);
          window.location.href = newUrl;
        }
        return true;
      } else {
        console.warn('⚠️ Empty keyword');
        if (window.toast) {
          window.toast.warning('Please enter a search term');
        }
        searchInput.focus();
        return false;
      }
    }
    
    function initSearchHandlers() {
      const searchBtn = document.getElementById("searchBtn");
      const searchInput = document.getElementById("searchInput");
      const searchForm = document.getElementById("searchForm");

      if (!searchBtn || !searchInput) {
        console.warn('⚠️ Search button/input not found, retrying...');
        setTimeout(initSearchHandlers, 100);
        return;
      }

      console.log('✅ Found search elements:', { searchBtn: !!searchBtn, searchInput: !!searchInput, searchForm: !!searchForm });

      // Populate search input with current query on page load
      const currentQuery = getQueryFromURL();
      if (currentQuery) {
        searchInput.value = currentQuery;
        console.log('✅ Populated search input with:', currentQuery);
      }

      // Ensure button type is button (not submit) BEFORE cloning
      searchBtn.type = 'button';
      console.log('✅ Button type set to:', searchBtn.type);

      // Remove any existing listeners by cloning elements
      const newSearchBtn = searchBtn.cloneNode(true);
      const newSearchInput = searchInput.cloneNode(true);
      newSearchBtn.type = 'button';
      if (currentQuery) {
        newSearchInput.value = currentQuery;
      }
      
      searchBtn.parentNode.replaceChild(newSearchBtn, searchBtn);
      searchInput.parentNode.replaceChild(newSearchInput, searchInput);

      // CRITICAL: Attach form handler AFTER cloning to ensure it works with new elements
      const updatedForm = document.getElementById("searchForm");
      if (updatedForm) {
        // Create form submit handler
        function handleFormSubmit(e) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          console.log('🔍 Form submit prevented, calling handleSearch');
          handleSearch();
          return false;
        }
        
        // Remove any existing handlers
        updatedForm.onsubmit = null;
        // Attach multiple layers of prevention
        updatedForm.onsubmit = handleFormSubmit;
        updatedForm.addEventListener("submit", handleFormSubmit, { capture: true, passive: false });
        updatedForm.setAttribute('onsubmit', 'event.preventDefault(); event.stopPropagation(); return false;');
      }

      // Click handler
      newSearchBtn.onclick = function(e) {
        e.preventDefault();
        e.stopPropagation();
        console.log('🔍 Button clicked');
        handleSearch();
      };
      newSearchBtn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        console.log('🔍 Button click event caught');
        handleSearch();
      });

      // Enter key handler - use keydown for better compatibility
      newSearchInput.onkeydown = function(e) {
        if (e.key === "Enter" || e.keyCode === 13) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          console.log('🔍 Enter key pressed (keydown)');
          handleSearch();
          return false;
        }
      };
      newSearchInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.keyCode === 13) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();
          console.log('🔍 Enter key event caught (keydown)');
          handleSearch();
          return false;
        }
      }, { capture: true });
      
      console.log('✅ Search handlers initialized');
    }

    // Load products and perform search
    loadProducts();
    
    // Initialize search handlers
    initSearchHandlers();
  }
  
  // Execute immediately if DOM is ready, otherwise wait for DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", initSearchPage, { once: true });
  } else {
    // DOM already loaded, execute immediately
    setTimeout(initSearchPage, 0);
  }
  
  // Also re-initialize on popstate (back/forward navigation)
  window.addEventListener('popstate', () => {
    setTimeout(initSearchPage, 100);
  });
}