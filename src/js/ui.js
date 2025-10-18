// ui.js - UI helpers and interactivity (vanilla JS)
(function(){
  const pages = document.querySelectorAll('.page');
  const navLinks = document.querySelectorAll('.nav-link');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  const modal = document.getElementById('product-modal');
  const cartBadge = document.getElementById('nav-cart');
  function showPage(id){
    pages.forEach(p=> p.id===id ? p.classList.add('active') : p.classList.remove('active'));
    mainNav.classList.remove('open');
    location.hash = '#'+id;
  }
  function updateCartCount(){
    const cart = DemoDB.getCart();
    const total = cart.items.reduce((s,i)=> s + i.qty, 0);
    cartBadge.textContent = `Cart (${total})`;
  }
  function openModal(html){
    modal.hidden = false;
    modal.innerHTML = `<div class="modal-card">${html}<button class="close" id="modal-close">Close</button></div>`;
    modal.querySelector('#modal-close').addEventListener('click', ()=> closeModal());
  }
  function closeModal(){ modal.hidden = true; modal.innerHTML = ''; }
  function renderProducts(zone, containerId){
    const grid = document.getElementById(containerId);
    grid.innerHTML = '';
    const prods = DemoDB.getProductsByZone(zone);
    prods.forEach(p=>{
      const el = document.createElement('article');
      el.className = 'product';
      el.innerHTML = `<img src="${p.image}" alt="${p.title}" loading="lazy"><div class="title">${p.title}</div><div class="muted">${p.short||''}</div><div class="actions"><div><strong>${p.price? '₦'+p.price : 'Free'}</strong></div><div style="margin-left:auto"><button class="btn small" data-id="${p.id}" data-action="preview">Preview</button> <button class="btn small" data-id="${p.id}" data-action="add">Add</button></div></div>`;
      grid.appendChild(el);
    });
  }
  function renderAll(){
    renderProducts('fiction','fiction-grid');
    renderProducts('epamphlet','epamphlet-grid');
    renderProducts('biblebox','biblebox-grid');
    renderProducts('faithwear','faithwear-grid');
    updateCartCount();
  }
  document.body.addEventListener('click', function(e){
    const btn = e.target.closest('button') || e.target.closest('a');
    if(!btn) return;
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if(btn.classList.contains('nav-link')){
      const route = btn.dataset.route || (btn.getAttribute('href') && btn.getAttribute('href').replace('#',''));
      showPage(route || 'home'); return;
    }
    if(e.target.id==='cta-fiction'){ showPage('fiction'); return; }
    if(action==='preview'){ const prod = DemoDB.getProduct(id); openModal(`<h3>${prod.title}</h3><p>${prod.short}</p><p><strong>${prod.price? '₦'+prod.price:'Free'}</strong></p><div style="margin-top:0.75rem"><button class="btn primary" id="buy-now" data-id="${prod.id}">Buy / Checkout</button></div>`); return; }
    if(action==='add'){ const prod = DemoDB.getProduct(id); const cart = DemoDB.getCart(); const idx = cart.items.findIndex(i=>i.id===id); if(idx>-1) cart.items[idx].qty+=1; else cart.items.push({id:prod.id, title:prod.title, price:prod.price||0, qty:1}); DemoDB.saveCart(cart); updateCartCount(); alert('Added to cart'); return; }
    if(btn.id==='modal-close') closeModal();
    if(btn.id==='mobile-menu-btn' || btn===mobileBtn){ mainNav.classList.toggle('open'); return; }
    if(btn.id==='btn-login'){ showLogin(); return; }
    if(btn.id==='btn-admin'){ showAdmin(); return; }
    if(btn.id==='theme-toggle'){ document.body.classList.toggle('theme-dark'); document.body.classList.toggle('theme-milk'); return; }
    if(btn.id==='buy-now'){ closeModal(); showPage('cart'); renderCart(); return; }
    if(btn.dataset.action==='cart-remove'){ const cid = btn.dataset.id; const cart=DemoDB.getCart(); cart.items = cart.items.filter(i=>i.id!==cid); DemoDB.saveCart(cart); renderCart(); updateCartCount(); return; }
    if(btn.id==='checkout-now'){ performCheckout(); return; }
  });

  function renderCart(){
    const wrap = document.getElementById('cart-contents');
    const cart = DemoDB.getCart();
    if(!cart.items.length){ wrap.innerHTML = '<div class="card muted">Your cart is empty</div>'; return; }
    wrap.innerHTML = '<div class="cart-list"></div><div style="margin-top:0.5rem"><button class="btn primary" id="checkout-now">Checkout</button></div>';
    const list = wrap.querySelector('.cart-list');
    cart.items.forEach(i=>{
      const prod = DemoDB.getProduct(i.id);
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `<img src="${prod.image}" alt="${i.title}"><div><strong>${i.title}</strong><div class="muted">₦${i.price||0} × ${i.qty}</div></div><div style="margin-left:auto"><button class="btn small" data-action="cart-remove" data-id="${i.id}">Remove</button></div>`;
      list.appendChild(row);
    });
  }

  function performCheckout(){
    const cart = DemoDB.getCart();
    if(!cart.items.length){ alert('Cart empty'); return; }
    const order = { id:'o'+Date.now(), items:cart.items, total: cart.items.reduce((s,i)=> s + (i.price||0)*i.qty,0), status:'paid', createdAt: new Date().toISOString() };
    DemoDB.addOrder(order);
    DemoDB.saveCart({items:[]});
    updateCartCount();
    document.getElementById('cart-contents').innerHTML = `<div class="card"><h3>Payment successful</h3><p>Reference: ${order.id}</p></div>`;
  }

  function showLogin(){
    openModal(`<h3>Login / Signup</h3><form id="login-form"><input name="email" type="email" placeholder="Email" required><input name="name" placeholder="Display name"><div style="margin-top:0.5rem"><button class="btn primary" type="submit">Continue</button></div></form>`);
    const form = document.getElementById('login-form');
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      const fd = new FormData(form); const email = fd.get('email'); const name = fd.get('name') || email.split('@')[0];
      const data = DemoDB.load();
      let user = data.users.find(u=>u.email===email);
      if(!user){ user={id:'u'+Date.now(), email, name}; data.users.push(user); localStorage.setItem('ds_demo_data_v1', JSON.stringify(data)); }
      localStorage.setItem('ds_current_user', JSON.stringify(user));
      closeModal();
      document.getElementById('account-area').innerHTML = `<p>Hello, <strong>${user.name}</strong></p><div id="user-tracker"></div>`;
      if(!user.hasPlan){ window.readingPlan && window.readingPlan.showPlanModalIfFirstLogin && window.readingPlan.showPlanModalIfFirstLogin(user); user.hasPlan=true; const d=DemoDB.load(); const idx=d.users.findIndex(u=>u.email===user.email); d.users[idx]=user; localStorage.setItem('ds_demo_data_v1', JSON.stringify(d)); }
    }, {once:true});
  }

  function showAdmin(){
    const code = prompt('Enter admin code (demo):');
    const data = DemoDB.load();
    if(code===data.settings.adminCode){
      showAdminPanel();
    } else { alert('Invalid admin code'); }
  }

  function showAdminPanel(){
    showPage('admin');
    const area = document.getElementById('admin-area');
    area.innerHTML = `
      <div class="admin-panel">
        <h3>Create Product</h3>
        <form id="admin-create">
          <input name="title" placeholder="Title" required>
          <input name="zone" placeholder="zone (fiction/epamphlet/biblebox/faithwear)" required>
          <input name="price" placeholder="Price (Naira)">
          <input name="image" placeholder="Image URL">
          <textarea name="short" placeholder="Short description"></textarea>
          <div style="margin-top:0.5rem"><button class="btn primary" type="submit">Create</button></div>
        </form>
        <h4 style="margin-top:1rem">Existing Products</h4>
        <div id="admin-products"></div>
      </div>`;
    const form = document.getElementById('admin-create');
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      const fd = new FormData(form);
      const prod = { id:'p'+Date.now(), title:fd.get('title'), zone:fd.get('zone'), price: Number(fd.get('price'))||0, image: fd.get('image') || 'assets/images/sample-hero.jpg', short: fd.get('short') };
      DemoDB.addProduct(prod); renderAll(); loadAdminProducts(); form.reset();
    });
    loadAdminProducts();
  }

  function loadAdminProducts(){
    const wrap = document.getElementById('admin-products');
    const list = DemoDB.getProducts();
    wrap.innerHTML = list.map(p=>`<div style="display:flex;gap:0.5rem;align-items:center;padding:0.4rem 0"><img src="${p.image}" style="width:48px;height:48px;object-fit:cover;border-radius:6px"><div style="flex:1"><strong>${p.title}</strong><div class="muted">₦${p.price||0} · ${p.zone}</div></div><div><button class="btn small" data-edit="${p.id}">Edit</button> <button class="btn small" data-del="${p.id}">Delete</button></div></div>`).join('');
    wrap.querySelectorAll('[data-del]').forEach(b=> b.addEventListener('click', e=>{ if(confirm('Delete product?')){ const id=e.target.dataset.del; const data=DemoDB.load(); data.products = data.products.filter(x=>x.id!==id); localStorage.setItem('ds_demo_data_v1', JSON.stringify(data)); renderAll(); loadAdminProducts(); } }));
    wrap.querySelectorAll('[data-edit]').forEach(b=> b.addEventListener('click', e=>{ const id=e.target.dataset.edit; const p=DemoDB.getProduct(id); const title = prompt('Title', p.title); if(title!=null){ DemoDB.updateProduct(id, {title}); renderAll(); loadAdminProducts(); } }));
  }

  function initThreeHero(){
    try{
      const container = document.getElementById('three-hero');
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(60, container.clientWidth/container.clientHeight, 0.1, 1000);
      camera.position.z = 3;
      const renderer = new THREE.WebGLRenderer({antialias:true, alpha:true});
      renderer.setSize(container.clientWidth, container.clientHeight);
      container.appendChild(renderer.domElement);
      const geometry = new THREE.IcosahedronGeometry(1.2,2);
      const material = new THREE.MeshStandardMaterial({color:0x8B4513, roughness:0.4, metalness:0.6, emissive:0x332211});
      const mesh = new THREE.Mesh(geometry, material); scene.add(mesh);
      scene.add(new THREE.AmbientLight(0xffffff,0.4)); const light=new THREE.PointLight(0xffffff,1); light.position.set(3,3,3); scene.add(light);
      let mouseX=0, mouseY=0, halfX=window.innerWidth/2, halfY=window.innerHeight/2;
      document.addEventListener('mousemove', e=>{ mouseX=(e.clientX-halfX); mouseY=(e.clientY-halfY); });
      function animate(){ requestAnimationFrame(animate); const tx = mouseX*0.001, ty = mouseY*0.001; mesh.rotation.y += 0.05*(tx-mesh.rotation.y); mesh.rotation.x += 0.05*(ty-mesh.rotation.x); renderer.render(scene,camera); } animate();
      window.addEventListener('resize', ()=>{ renderer.setSize(container.clientWidth, container.clientHeight); camera.aspect = container.clientWidth/container.clientHeight; camera.updateProjectionMatrix(); });
    }catch(err){ console.warn('Three init failed', err); }
  }

  document.addEventListener('DOMContentLoaded', function(){
    renderAll();
    initThreeHero();
    if(location.hash) showPage(location.hash.replace('#',''));
    navLinks.forEach(a=> a.addEventListener('click', function(e){ const route = this.dataset.route || this.getAttribute('href').replace('#',''); showPage(route); }));
    document.getElementById('year').textContent = new Date().getFullYear();
  });
  window.UI = { renderAll, showPage, renderCart };
})();
