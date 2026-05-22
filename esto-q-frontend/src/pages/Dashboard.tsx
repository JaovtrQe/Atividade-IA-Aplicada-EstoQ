import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import api from '../api/axios'

interface Product {
  id: string
  name: string
  description?: string
  price: number
  quantity: number
  category?: string
  sku?: string
}

const empty = { name: '', description: '', price: '', quantity: '', category: '', sku: '' }

export default function Dashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [form, setForm] = useState(empty)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  async function fetchProducts() {
    try {
      const { data } = await api.get('/products')
      setProducts(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchProducts() }, [])

  async function handleLogout() {
    await logout()
    navigate('/login')
  }

  function openCreate() {
    setForm(empty)
    setSelected(null)
    setModal('create')
  }

  function openEdit(p: Product) {
    setSelected(p)
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: String(p.price),
      quantity: String(p.quantity),
      category: p.category ?? '',
      sku: p.sku ?? '',
    })
    setModal('edit')
  }

  async function handleSave() {
    setSaving(true)
    try {
      const payload = {
        name: form.name,
        description: form.description || undefined,
        price: Number(form.price),
        quantity: Number(form.quantity),
        category: form.category || undefined,
        sku: form.sku || undefined,
      }
      if (modal === 'create') {
        await api.post('/products', payload)
      } else {
        await api.patch(`/products/${selected!.id}`, payload)
      }
      await fetchProducts()
      setModal(null)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    await api.delete(`/products/${id}`)
    setDeleteId(null)
    await fetchProducts()
  }

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category?.toLowerCase().includes(search.toLowerCase()) ||
    p.sku?.toLowerCase().includes(search.toLowerCase())
  )

  const totalItems = products.reduce((a, p) => a + p.quantity, 0)
  const totalValue = products.reduce((a, p) => a + p.price * p.quantity, 0)
  const lowStock = products.filter(p => p.quantity <= 5).length

  return (
    <div className="min-h-screen bg-[#0f1117] text-white">
      {/* Navbar */}
      <nav className="border-b border-white/5 bg-[#161b27] px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight">EstoQ</span>
        </div>
        <button
          onClick={handleLogout}
          className="text-sm text-slate-400 hover:text-white flex items-center gap-1.5 transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
          </svg>
          Sair
        </button>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Estoque</h1>
          <p className="text-slate-400 text-sm mt-1">Gerencie seus produtos em tempo real</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total de produtos', value: products.length, icon: '📦', color: 'violet' },
            { label: 'Itens em estoque', value: totalItems, icon: '🔢', color: 'blue' },
            { label: 'Estoque baixo', value: lowStock, icon: '⚠️', color: 'amber' },
          ].map(s => (
            <div key={s.label} className="bg-[#161b27] border border-white/5 rounded-xl p-5">
              <div className="text-2xl mb-2">{s.icon}</div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-slate-400 text-sm mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Value card */}
        <div className="bg-gradient-to-r from-violet-600/20 to-violet-800/10 border border-violet-500/20 rounded-xl p-5 mb-8 flex items-center justify-between">
          <div>
            <p className="text-slate-400 text-sm">Valor total do estoque</p>
            <p className="text-3xl font-bold mt-1">
              {totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </p>
          </div>
          <div className="w-12 h-12 bg-violet-600/30 rounded-xl flex items-center justify-center text-2xl">💰</div>
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Buscar por nome, categoria ou SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-[#161b27] border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
          />
          <button
            onClick={openCreate}
            className="bg-violet-600 hover:bg-violet-500 text-white font-medium px-5 py-2.5 rounded-lg transition flex items-center gap-2 whitespace-nowrap"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Novo produto
          </button>
        </div>

        {/* Table */}
        <div className="bg-[#161b27] border border-white/5 rounded-xl overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-20 text-slate-500">
              <div className="text-4xl mb-3">📭</div>
              <p>{search ? 'Nenhum produto encontrado.' : 'Nenhum produto cadastrado ainda.'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/5 text-slate-400 text-left">
                    <th className="px-5 py-3.5 font-medium">Produto</th>
                    <th className="px-5 py-3.5 font-medium">SKU</th>
                    <th className="px-5 py-3.5 font-medium">Categoria</th>
                    <th className="px-5 py-3.5 font-medium">Preço</th>
                    <th className="px-5 py-3.5 font-medium">Qtd</th>
                    <th className="px-5 py-3.5 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p, i) => (
                    <tr
                      key={p.id}
                      className={`border-b border-white/5 hover:bg-white/[0.02] transition ${i === filtered.length - 1 ? 'border-b-0' : ''}`}
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium text-white">{p.name}</div>
                        {p.description && <div className="text-slate-500 text-xs mt-0.5 truncate max-w-[200px]">{p.description}</div>}
                      </td>
                      <td className="px-5 py-4 text-slate-400">{p.sku ?? '—'}</td>
                      <td className="px-5 py-4">
                        {p.category ? (
                          <span className="px-2.5 py-1 bg-violet-500/10 text-violet-300 rounded-full text-xs">{p.category}</span>
                        ) : '—'}
                      </td>
                      <td className="px-5 py-4 text-white font-medium">
                        {p.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`font-semibold ${p.quantity <= 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                          {p.quantity}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            className="p-1.5 text-slate-400 hover:text-violet-400 hover:bg-violet-500/10 rounded-lg transition"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal criar/editar */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-[#161b27] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-lg font-semibold mb-5">
              {modal === 'create' ? 'Novo produto' : 'Editar produto'}
            </h3>
            <div className="space-y-3">
              {[
                { key: 'name', label: 'Nome *', placeholder: 'Nome do produto', type: 'text' },
                { key: 'description', label: 'Descrição', placeholder: 'Descrição opcional', type: 'text' },
                { key: 'price', label: 'Preço *', placeholder: '0.00', type: 'number' },
                { key: 'quantity', label: 'Quantidade *', placeholder: '0', type: 'number' },
                { key: 'category', label: 'Categoria', placeholder: 'Ex: Eletrônicos', type: 'text' },
                { key: 'sku', label: 'SKU', placeholder: 'Código único', type: 'text' },
              ].map(f => (
                <div key={f.key}>
                  <label className="block text-xs text-slate-400 mb-1">{f.label}</label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full bg-[#0f1117] border border-white/10 rounded-lg px-3 py-2 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition text-sm"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setModal(null)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-lg transition text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.price || !form.quantity}
                className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white py-2.5 rounded-lg transition text-sm flex items-center justify-center"
              >
                {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal confirmação de delete */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className="bg-[#161b27] border border-white/10 rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center">
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="text-lg font-semibold mb-2">Remover produto?</h3>
            <p className="text-slate-400 text-sm mb-6">Essa ação não pode ser desfeita.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="flex-1 bg-white/5 hover:bg-white/10 text-white py-2.5 rounded-lg transition text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(deleteId)}
                className="flex-1 bg-red-600 hover:bg-red-500 text-white py-2.5 rounded-lg transition text-sm"
              >
                Remover
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}