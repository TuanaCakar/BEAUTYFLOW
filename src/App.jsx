import { useState, useEffect } from 'react'
import './App.css'

const emptyForm = {
  name: '',
  brand: '',
  category: 'Cilt Bakımı',
  price: '',
  usage: 'Sabah ve Akşam',
  expiry: '',
  status: 'Kullanılıyor'
}

function App() {
  const [products, setProducts] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('beautyflow-products')) || []
    } catch {
      return []
    }
  })

  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Tümü')

  useEffect(() => {
    localStorage.setItem(
      'beautyflow-products',
      JSON.stringify(products)
    )
  }, [products])

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  function handleSubmit(e) {
    e.preventDefault()

    if (editingId !== null) {
      setProducts(products.map(product =>
        product.id === editingId
          ? { ...form, id: editingId }
          : product
      ))
    } else {
      setProducts([
        ...products,
        { ...form, id: crypto.randomUUID() }
      ])
    }

    setForm(emptyForm)
    setEditingId(null)
  }

  function editProduct(product) {
    setForm({ ...product })
    setEditingId(product.id)
  }

  function deleteProduct(id) {
    if (window.confirm('Bu ürünü silmek istiyor musunuz?')) {
      setProducts(products.filter(product => product.id !== id))

      if (editingId === id) {
        setForm(emptyForm)
        setEditingId(null)
      }
    }
  }

  const filteredProducts = products.filter(product =>
    `${product.name} ${product.brand}`
      .toLocaleLowerCase('tr')
      .includes(search.toLocaleLowerCase('tr')) &&
    (category === 'Tümü' || product.category === category)
  )

  const totalPrice = products.reduce(
    (total, product) => total + Number(product.price), 0
  )

  return (
    <div className="app">
      <header className="header">
        <span className="logo">✿ BEAUTYFLOW</span>
        <p>Kişisel Bakım Ürünleri Takip Sistemi</p>
        <h1>Güzelliğine iyi bak.</h1>
        <p>Bakım ürünlerini keşfet, düzenle ve takip et.</p>
      </header>

      <div className="statistics">
        <div className="stat">
          <h3>Toplam Ürün</h3>
          <strong>{products.length}</strong>
        </div>

        <div className="stat">
          <h3>Toplam Harcama</h3>
          <strong>{totalPrice.toLocaleString('tr-TR')} TL</strong>
        </div>

        <div className="stat">
          <h3>Aktif Ürünler</h3>
          <strong>
            {products.filter(p => p.status === 'Kullanılıyor').length}
          </strong>
        </div>
      </div>

      <section className="form-section">
        <h2>
          {editingId !== null ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
        </h2>

        <form onSubmit={handleSubmit}>
          <input
            name="name"
            placeholder="Ürün adı"
            value={form.name}
            onChange={handleChange}
            required
          />

          <input
            name="brand"
            placeholder="Marka"
            value={form.brand}
            onChange={handleChange}
            required
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option>Cilt Bakımı</option>
            <option>Saç Bakımı</option>
            <option>Vücut Bakımı</option>
            <option>Makyaj</option>
            <option>Parfüm</option>
          </select>

          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            placeholder="Fiyat (TL)"
            value={form.price}
            onChange={handleChange}
            required
          />

          <select
            name="usage"
            value={form.usage}
            onChange={handleChange}
          >
            <option>Sabah ve Akşam</option>
            <option>Sabah</option>
            <option>Akşam</option>
            <option>İhtiyaç Duyulduğunda</option>
          </select>

          <label>
            Son Kullanma Tarihi
            <input
              name="expiry"
              type="date"
              value={form.expiry}
              onChange={handleChange}
            />
          </label>

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option>Kullanılıyor</option>
            <option>Henüz Açılmadı</option>
            <option>Bitti</option>
          </select>

          <button type="submit" className="primary-button">
            {editingId !== null ? 'Güncelle' : '+ Ürün Ekle'}
          </button>

          {editingId !== null && (
            <button type="button" onClick={() => {
              setForm(emptyForm)
              setEditingId(null)
            }}>
              Vazgeç
            </button>
          )}
        </form>
      </section>

      <section className="products-section">
        <h2>Bakım Koleksiyonum</h2>

        <div className="filters">
          <input
            placeholder="Ürün veya marka ara..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
          >
            <option>Tümü</option>
            <option>Cilt Bakımı</option>
            <option>Saç Bakımı</option>
            <option>Vücut Bakımı</option>
            <option>Makyaj</option>
            <option>Parfüm</option>
          </select>
        </div>

        <div className="product-grid">
          {filteredProducts.length === 0 && (
            <p>Gösterilecek ürün bulunamadı.</p>
          )}

          {filteredProducts.map(product => (
            <article className="product-card" key={product.id}>
              <div className="product-icon">🌸</div>
              <span className="category">{product.category}</span>
              <h3>{product.name}</h3>
              <p>{product.brand}</p>
              <p>Fiyat: {product.price} TL</p>
              <p>Kullanım: {product.usage}</p>
              <p>Son kullanma: {product.expiry || 'Belirtilmedi'}</p>
              <p>Durum: {product.status}</p>

              {product.expiry &&
                product.expiry < new Date().toLocaleDateString('sv-SE') && (
                  <p className="expired">Son kullanma tarihi geçmiş!</p>
              )}

              <div className="actions">
                <button onClick={() => editProduct(product)}>
                  Düzenle
                </button>
                <button onClick={() => deleteProduct(product.id)}>
                  Sil
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <footer>
        BEAUTYFLOW © 2026 | Developed by Tuana Çakar
      </footer>
    </div>
  )
}

export default App