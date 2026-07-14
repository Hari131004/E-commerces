// Dark mode
    function toggleDarkMode() {
      document.body.classList.toggle('dark-mode');
      localStorage.setItem("darkMode", document.body.classList.contains('dark-mode'));
    }
    function loadDarkMode() {
      const isDark = localStorage.getItem("darkMode") === "true";
      if (isDark) document.body.classList.add('dark-mode');
    }

    // Auth logic
    function getUsers() { return JSON.parse(localStorage.getItem("users") || "[]"); }
    function setUsers(users) { localStorage.setItem("users", JSON.stringify(users)); }

    function showLogin() {
      document.getElementById('signupSection').style.display = 'none';
      document.getElementById('loginSection').style.display = 'block';
      document.querySelectorAll('#signupSection #message, #loginSection #message')[0].textContent = "";
    }
    function showSignup() {
      document.getElementById('signupSection').style.display = 'block';
      document.getElementById('loginSection').style.display = 'none';
      document.querySelectorAll('#signupSection #message, #loginSection #message')[0].textContent = "";
    }

    document.getElementById('signupForm').addEventListener('submit', function(e){
      e.preventDefault();
      const name = signupName.value, email = signupEmail.value, password = signupPassword.value;
      let users = getUsers();
      if(users.some(u => u.email === email)) return showAuthMessage("Email already registered!");
      users.push({name, email, password});
      setUsers(users);
      showAuthMessage("Sign up successful! Please log in.");
      showLogin();
      this.reset();
    });

    document.getElementById('loginForm').addEventListener('submit', function(e){
      e.preventDefault();
      const email = loginEmail.value, password = loginPassword.value;
      let users = getUsers();
      const user = users.find(u => u.email === email && u.password === password);
      if(user) showMain(user);
      else showAuthMessage("Invalid email or password.");
      this.reset();
    });

    function showAuthMessage(msg) {
      if (signupSection.style.display !== 'none')
        signupSection.querySelector('#message').textContent = msg;
      else
        loginSection.querySelector('#message').textContent = msg;
    }

    function showMain(user) {
      authSection.style.display = 'none';
      mainSection.style.display = 'block';
      welcome.textContent = `Welcome, ${user.name}!`;
      localStorage.setItem("loggedInUser", JSON.stringify(user));
      loadCart();
      renderProducts();
      updateCartCount();
    }

    function logout() {
      localStorage.removeItem("loggedInUser");
      authSection.style.display = 'block';
      mainSection.style.display = 'none';
      showSignup();
    }

    window.onload = function() {
      loadDarkMode();
      showSignup();
      const loggedIn = localStorage.getItem("loggedInUser");
      if (loggedIn) showMain(JSON.parse(loggedIn));
    };

    // Product list
    const productList = [
      { id: 1, name: "Apple iPhone 17 Pro", price: 134900, image: "https://www.apple.com/in/iphone-17-pro/images/overview/highlights/highlights_design_endframe__flnga0hibmeu_large_2x.jpg" },
      { id: 2, name: "Sony WH-1000XM4 Headphones", price: 25999, image: "https://m.media-amazon.com/images/I/61oqO1AMbdL._SX466_.jpg" },
      { id: 3, name: "Dell Inspiron Laptop", price: 75999, image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80" },
      { id: 4, name: "Samsung Galaxy S23", price: 79999, image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSgTy8vSFwlx-fimfLEQU9HOL2ftjVka83v2A&s" },
      { id: 5, name: "Canon EOS M50 Camera", price: 61999, image: "https://m.media-amazon.com/images/I/41d5EWYLgnL._AC_UF1000,1000_QL80_.jpg" },
      { id: 6, name: "Nike Air Max Shoes", price: 9999, image: "https://static.nike.com/a/images/t_web_pdp_936_v2/f_auto/34604cb1-acc6-4a40-bf26-60185ca7da5c/NIKE+AIR+MAX+1+ESS.png" },
      { id: 7, name: "JBL Flip 6 Speaker", price: 9999, image: "https://in.jbl.com/dw/image/v2/BFND_PRD/on/demandware.static/-/Sites-masterCatalog_Harman/default/dw593abf39/2_JBL_FLIP6_3_4_RIGHT_BLACK_30195_x1.png?sw=535&sh=535" },
      { id: 8, name: "Apple Watch Series 8", price: 45999, image: "https://cdn.jiostore.online/v2/jmd-asp/jdprod/wrkr/products/pictures/item/free/resize-w:450/OeK8PFI4vA-apple-watch-ultra-2-gps-cellular-49mm-titanium-case-with-orange-ocean-band-494226901-i-1-1200wx1200h.jpeg" }
    ];

    function renderProducts() {
      const productsDiv = document.getElementById("products");
      productsDiv.innerHTML = "";
      productList.forEach(product => {
        const el = document.createElement("div");
        el.className = "product";
        el.innerHTML = `<img src="${product.image}" alt="${product.name}">
          <h3>${product.name}</h3>
          <p>₹${product.price.toLocaleString("en-IN")}</p>
          <button onclick="addToCart(${product.id})">Add to Cart</button>`;
        productsDiv.appendChild(el);
      });
    }

    let cart = [];
    function saveCart() { localStorage.setItem("cart", JSON.stringify(cart)); }
    function loadCart() { cart = JSON.parse(localStorage.getItem("cart") || "[]"); }

    function addToCart(id) {
      const product = productList.find(p => p.id === id);
      const item = cart.find(i => i.id === id);
      if (item) item.qty += 1;
      else cart.push({id, name: product.name, price: product.price, qty: 1});
      saveCart();
      notify("Added to cart!");
      updateCartCount();
      renderCart();
    }

    function showCart() { document.getElementById("cart").style.display = "block"; renderCart(); }
    function toggleCart() {
      const cartDiv = document.getElementById("cart");
      cartDiv.style.display = cartDiv.style.display === "block" ? "none" : "block";
      if (cartDiv.style.display === "block") renderCart();
    }

    function renderCart() {
      const itemsDiv = document.getElementById("cart-items");
      itemsDiv.innerHTML = "";
      if (cart.length === 0) {
        itemsDiv.innerHTML = "<p>Your cart is empty.</p>";
        document.getElementById("cart-total").textContent = "";
        return;
      }
      cart.forEach(item => {
        const itemDiv = document.createElement("div");
        itemDiv.className = "cart-item";
        itemDiv.innerHTML = `
          <span>${item.name}</span> 
          <span>Qty: ${item.qty}</span> 
          <span>₹${(item.price * item.qty).toLocaleString("en-IN")}</span>
          <button onclick="updateQty(${item.id}, 1)">+</button>
          <button onclick="updateQty(${item.id}, -1)">-</button>
          <button onclick="removeFromCart(${item.id})">Remove</button>`;
        itemsDiv.appendChild(itemDiv);
      });
      const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      document.getElementById("cart-total").textContent = "Total: ₹" + total.toLocaleString("en-IN");
    }

    function updateQty(id, delta) {
      const item = cart.find(i => i.id === id);
      if (!item) return;
      item.qty += delta;
      if (item.qty <= 0) removeFromCart(id);
      saveCart();
      renderCart();
      updateCartCount();
    }

    function removeFromCart(id) {
      cart = cart.filter(i => i.id !== id);
      saveCart();
      renderCart();
      updateCartCount();
      notify("Removed from cart!");
    }

    function updateCartCount() {
      document.querySelector(".show-cart").textContent = "🛒 " + cart.length;
    }

    function checkout() {
      if (cart.length === 0) return notify("Your cart is empty!");
      notify("Thank you for shopping with ShopEase!");
      cart = [];
      saveCart();
      renderCart();
      updateCartCount();
    }

    // Small toast notification
    function notify(msg) {
      const n = document.createElement("div");
      n.textContent = msg;
      n.style.position = "fixed";
      n.style.bottom = "100px";
      n.style.right = "30px";
      n.style.background = "#007bfc";
      n.style.color = "#fff";
      n.style.padding = "10px 20px";
      n.style.borderRadius = "6px";
      n.style.boxShadow = "0 2px 8px rgba(0,0,0,0.3)";
      document.body.appendChild(n);
      setTimeout(()=>n.remove(),2000);
    }