const API_URL = 'http://localhost:3000/api';

let currentEditId = null;
let currentEditType = null;

// Pagination state
let brandPage = 1;
let carPage = 1;
let allBrands = [];
let allCars = [];
let filteredBrands = [];
let filteredCars = [];

// Tab switching
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tabName = btn.dataset.tab;
    
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    
    btn.classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    if (tabName === 'brands') {
      loadBrands();
    } else if (tabName === 'cars') {
      loadBrands(); // Load brands for dropdown
      loadCars();
    }
  });
});

// Load brands on page load
window.addEventListener('load', () => {
  loadBrands();
});

// ===== PAGINATION & FILTERING HELPERS =====
function getPageSize(type) {
  const selector = type === 'brand' ? 'brandPageSize' : 'carPageSize';
  return parseInt(document.getElementById(selector).value) || 5;
}

function paginateItems(items, page, pageSize) {
  const startIndex = (page - 1) * pageSize;
  return items.slice(startIndex, startIndex + pageSize);
}

function getTotalPages(items, pageSize) {
  return Math.ceil(items.length / pageSize);
}

function resetBrandPagination() {
  brandPage = 1;
}

function resetCarPagination() {
  carPage = 1;
}

// ===== BRANDS =====
async function loadBrands() {
  try {
    const response = await fetch(`${API_URL}/brands`);
    allBrands = await response.json();
    filteredBrands = allBrands;
    brandPage = 1;
    
    displayBrands();
    populateBrandDropdown(allBrands);
  } catch (error) {
    console.error('Error loading brands:', error);
    alert('Error loading brands');
  }
}

function filterBrands() {
  const searchTerm = document.getElementById('brandFilter').value.toLowerCase();
  filteredBrands = allBrands.filter(brand => 
    brand.name.toLowerCase().includes(searchTerm)
  );
  brandPage = 1;
  displayBrands();
}

function displayBrands() {
  const pageSize = getPageSize('brand');
  const paginatedBrands = paginateItems(filteredBrands, brandPage, pageSize);
  const totalPages = getTotalPages(filteredBrands, pageSize);
  
  const brandsList = document.getElementById('brandsList');
  
  if (!paginatedBrands.length) {
    brandsList.innerHTML = '<div class="empty-msg">No brands found</div>';
  } else {
    brandsList.innerHTML = paginatedBrands.map(brand => `
      <div class="item">
        <div class="item-info">
          <strong>${brand.name}</strong>
          <p>ID: ${brand.id}</p>
        </div>
        <div class="item-actions">
          <button class="btn btn-edit" onclick="editBrand(${brand.id}, '${brand.name}')">Edit</button>
          <button class="btn btn-delete" onclick="deleteBrand(${brand.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }
  
  document.getElementById('brandPageInfo').textContent = `Page ${brandPage} of ${totalPages || 1}`;
}

function populateBrandDropdown(brands) {
  const dropdown = document.getElementById('carBrandId');
  const filterDropdown = document.getElementById('carBrandFilter');
  const selected = dropdown.value;
  const filterSelected = filterDropdown.value;
  
  dropdown.innerHTML = '<option value="">Select Brand</option>' + 
    brands.map(brand => `<option value="${brand.id}">${brand.name}</option>`).join('');
  
  filterDropdown.innerHTML = '<option value="">All Brands</option>' + 
    brands.map(brand => `<option value="${brand.id}">${brand.name}</option>`).join('');
  
  dropdown.value = selected;
  filterDropdown.value = filterSelected;
}

function prevBrandPage() {
  if (brandPage > 1) {
    brandPage--;
    displayBrands();
  }
}

function nextBrandPage() {
  const pageSize = getPageSize('brand');
  const totalPages = getTotalPages(filteredBrands, pageSize);
  if (brandPage < totalPages) {
    brandPage++;
    displayBrands();
  }
}

async function addBrand() {
  const name = document.getElementById('brandName').value.trim();
  
  if (!name) {
    alert('Please enter a brand name');
    return;
  }
  
  try {
    const response = await fetch(`${API_URL}/brands`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });
    
    if (response.ok) {
      document.getElementById('brandName').value = '';
      loadBrands();
      alert('Brand added successfully!');
    } else {
      alert('Error adding brand');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error adding brand');
  }
}

function editBrand(id, name) {
  currentEditId = id;
  currentEditType = 'brand';
  
  document.getElementById('modalTitle').textContent = 'Edit Brand';
  document.getElementById('modalBody').innerHTML = `
    <input type="text" id="editInput" value="${name}" class="input" placeholder="Brand Name">
  `;
  
  document.getElementById('modal').style.display = 'block';
}

async function deleteBrand(id) {
  if (!confirm('Are you sure you want to delete this brand?')) return;
  
  try {
    const response = await fetch(`${API_URL}/brands/${id}`, { method: 'DELETE' });
    
    if (response.ok) {
      loadBrands();
      alert('Brand deleted successfully!');
    } else {
      alert('Error deleting brand');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error deleting brand');
  }
}

// ===== CARS =====
async function loadCars() {
  try {
    const response = await fetch(`${API_URL}/cars`);
    allCars = await response.json();
    filteredCars = allCars;
    carPage = 1;
    
    displayCars();
  } catch (error) {
    console.error('Error loading cars:', error);
    alert('Error loading cars');
  }
}

function filterCars() {
  const modelSearch = document.getElementById('carModelFilter').value.toLowerCase();
  const brandFilter = document.getElementById('carBrandFilter').value;
  
  filteredCars = allCars.filter(car => {
    const modelMatch = car.model.toLowerCase().includes(modelSearch);
    const brandMatch = !brandFilter || car.brand_id == brandFilter;
    return modelMatch && brandMatch;
  });
  
  carPage = 1;
  displayCars();
}

function displayCars() {
  const pageSize = getPageSize('car');
  const paginatedCars = paginateItems(filteredCars, carPage, pageSize);
  const totalPages = getTotalPages(filteredCars, pageSize);
  
  const carsList = document.getElementById('carsList');
  
  if (!paginatedCars.length) {
    carsList.innerHTML = '<div class="empty-msg">No cars found</div>';
  } else {
    carsList.innerHTML = paginatedCars.map(car => `
      <div class="item">
        <div class="item-info">
          <strong>${car.model}</strong>
          <p><strong>Brand:</strong> ${car.Brand ? car.Brand.name : 'N/A'}</p>
          <p><strong>Year:</strong> ${car.year || 'N/A'} | <strong>Price:</strong> $${car.price || 'N/A'}</p>
          <p><strong>Color:</strong> ${car.color || 'N/A'} | <strong>Doors:</strong> ${car.doors_num || 'N/A'}</p>
          <p><strong>Engine:</strong> ${car.engine_type || 'N/A'}</p>
        </div>
        <div class="item-actions">
          <button class="btn btn-edit" onclick="editCar(${car.id})">Edit</button>
          <button class="btn btn-delete" onclick="deleteCar(${car.id})">Delete</button>
        </div>
      </div>
    `).join('');
  }
  
  document.getElementById('carPageInfo').textContent = `Page ${carPage} of ${totalPages || 1}`;
}

function prevCarPage() {
  if (carPage > 1) {
    carPage--;
    displayCars();
  }
}

function nextCarPage() {
  const pageSize = getPageSize('car');
  const totalPages = getTotalPages(filteredCars, pageSize);
  if (carPage < totalPages) {
    carPage++;
    displayCars();
  }
}

async function addCar() {
  const brand_id = document.getElementById('carBrandId').value;
  const model = document.getElementById('carModel').value.trim();
  const year = document.getElementById('carYear').value;
  const price = document.getElementById('carPrice').value;
  const color = document.getElementById('carColor').value.trim();
  const doors_num = document.getElementById('carDoors').value;
  const engine_type = document.getElementById('carEngineType').value.trim();
  
  if (!brand_id || !model) {
    alert('Please select a brand and enter a model');
    return;
  }
  
  try {
    const response = await fetch(`${API_URL}/cars`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        brand_id: parseInt(brand_id),
        model,
        year: year ? parseInt(year) : null,
        price: price ? parseFloat(price) : null,
        color,
        doors_num: doors_num ? parseInt(doors_num) : null,
        engine_type
      })
    });
    
    if (response.ok) {
      document.getElementById('carModel').value = '';
      document.getElementById('carYear').value = '';
      document.getElementById('carPrice').value = '';
      document.getElementById('carColor').value = '';
      document.getElementById('carDoors').value = '';
      document.getElementById('carEngineType').value = '';
      document.getElementById('carBrandId').value = '';
      
      loadCars();
      alert('Car added successfully!');
    } else {
      alert('Error adding car');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error adding car');
  }
}

async function editCar(id) {
  try {
    const response = await fetch(`${API_URL}/cars/${id}`);
    const car = await response.json();
    
    currentEditId = id;
    currentEditType = 'car';
    
    document.getElementById('modalTitle').textContent = 'Edit Car';
    document.getElementById('modalBody').innerHTML = `
      <input type="text" id="editModel" value="${car.model}" class="input" placeholder="Model">
      <input type="number" id="editYear" value="${car.year || ''}" class="input" placeholder="Year">
      <input type="number" id="editPrice" value="${car.price || ''}" class="input" placeholder="Price" step="0.01">
      <input type="text" id="editColor" value="${car.color || ''}" class="input" placeholder="Color">
      <input type="number" id="editDoors" value="${car.doors_num || ''}" class="input" placeholder="Doors">
      <input type="text" id="editEngineType" value="${car.engine_type || ''}" class="input" placeholder="Engine Type">
    `;
    
    document.getElementById('modal').style.display = 'block';
  } catch (error) {
    console.error('Error:', error);
    alert('Error loading car details');
  }
}

async function deleteCar(id) {
  if (!confirm('Are you sure you want to delete this car?')) return;
  
  try {
    const response = await fetch(`${API_URL}/cars/${id}`, { method: 'DELETE' });
    
    if (response.ok) {
      loadCars();
      alert('Car deleted successfully!');
    } else {
      alert('Error deleting car');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error deleting car');
  }
}

// ===== MODAL =====
async function saveEdit() {
  try {
    if (currentEditType === 'brand') {
      const name = document.getElementById('editInput').value.trim();
      if (!name) {
        alert('Please enter a brand name');
        return;
      }
      
      const response = await fetch(`${API_URL}/brands/${currentEditId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      
      if (response.ok) {
        loadBrands();
        closeModal();
        alert('Brand updated successfully!');
      }
    } else if (currentEditType === 'car') {
      const model = document.getElementById('editModel').value.trim();
      const year = document.getElementById('editYear').value;
      const price = document.getElementById('editPrice').value;
      const color = document.getElementById('editColor').value.trim();
      const doors_num = document.getElementById('editDoors').value;
      const engine_type = document.getElementById('editEngineType').value.trim();
      
      if (!model) {
        alert('Please enter a model');
        return;
      }
      
      const response = await fetch(`${API_URL}/cars/${currentEditId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          year: year ? parseInt(year) : null,
          price: price ? parseFloat(price) : null,
          color,
          doors_num: doors_num ? parseInt(doors_num) : null,
          engine_type
        })
      });
      
      if (response.ok) {
        loadCars();
        closeModal();
        alert('Car updated successfully!');
      }
    }
  } catch (error) {
    console.error('Error:', error);
    alert('Error saving changes');
  }
}

function closeModal() {
  document.getElementById('modal').style.display = 'none';
  currentEditId = null;
  currentEditType = null;
}

window.onclick = (event) => {
  const modal = document.getElementById('modal');
  if (event.target === modal) {
    closeModal();
  }
};
