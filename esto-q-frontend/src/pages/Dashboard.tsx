import { useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts'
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
const COLORS = ['#7c3aed','#6d28d9','#a78bfa','#c4b5fd','#4c1d95','#8b5cf6','#ddd6fe']
const PER_PAGE = 8

export default function Dashboard() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const goToProfile = () => navigate('/profile')

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState<'create' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Product | null>(null)
  const [form, setForm] = useState(empty)
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [dark, setDark] = useState(true)

  // Aplica classe no body para modo claro/escuro
  useEffect(() => {
    document.body.className = dark ? 'dark' : 'light'
  }, [dark])

  const fetchProducts = useCallback(async () => {
    try {
      const { data } = await api.get('/products')
      setProducts(data)
    } catch {
      toast.error('Erro ao carregar produtos.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchProducts() }, [fetchProducts])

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
        toast.success('Produto criado com sucesso!')
      } else {
        await api.patch(`/products/${selected!.id}`, payload)
        toast.success('Produto atualizado!')
      }
      await fetchProducts()
      setModal(null)
    } catch {
      toast.error('Erro ao salvar produto.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id: string) {
    try {
      await api.delete(`/products/${id}`)
      toast.success('Produto removido.')
      setDeleteId(null)
      await fetchProducts()
    } catch {
      toast.error('Erro ao remover produto.')
    }
  }

  // Categorias únicas para o filtro
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))] as string[]

  // Dados para o gráfico de pizza
  const chartData = categories.map(cat => ({
    name: cat,
    value: products.filter(p => p.category === cat).reduce((a, p) => a + p.quantity, 0),
  }))

  // Filtragem
  const filtered = products.filter(p => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase())
    const matchCat = categoryFilter ? p.category === categoryFilter : true
    return matchSearch && matchCat
  })

  // Paginação
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  // Stats
  const totalItems = products.reduce((a, p) => a + p.quantity, 0)
  const totalValue = products.reduce((a, p) => a + p.price * p.quantity, 0)
  const lowStock = products.filter(p => p.quantity <= 5).length

  // Cores adaptadas ao tema
  const bg = dark ? 'bg-[#0f1117]' : 'bg-[#f4f6fb]'
  const card = dark ? 'bg-[#161b27] border-white/5' : 'bg-white border-slate-200'
  const input = dark
    ? 'bg-[#0f1117] border-white/10 text-white placeholder-slate-600 focus:border-violet-500'
    : 'bg-slate-100 border-slate-200 text-slate-900 placeholder-slate-400 focus:border-violet-500'
  const text = dark ? 'text-white' : 'text-slate-900'
  const sub = dark ? 'text-slate-400' : 'text-slate-500'

  return (
    <div className={`min-h-screen ${bg} ${text} transition-colors duration-300`}>
      {/* Navbar */}
      <nav className={`border-b ${dark ? 'border-white/5 bg-[#161b27]' : 'border-slate-200 bg-white'} px-6 py-4 flex items-center justify-between transition-colors duration-300`}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10" />
            </svg>
          </div>
          <span className="text-lg font-bold tracking-tight">EstoQ</span>
        </div>
        <div className="flex items-center gap-4">
          {/* Perfil */}
          <button
            onClick={goToProfile}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition ${dark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
            title="Perfil"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </button>
          {/* Toggle modo claro/escuro */}
          <button
            onClick={() => setDark(d => !d)}
            className={`w-9 h-9 rounded-lg flex items-center justify-center transition ${dark ? 'bg-white/5 hover:bg-white/10 text-slate-300' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}
            title={dark ? 'Modo claro' : 'Modo escuro'}
          >
            {dark ? '☀️' : '🌙'}
          </button>
          <button
            onClick={handleLogout}
            className={`text-sm flex items-center gap-1.5 transition ${sub} hover:${text}`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1" />
            </svg>
            Sair
          </button>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Estoque</h1>
          <p className={`${sub} text-sm mt-1`}>Gerencie seus produtos em tempo real</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total de produtos', value: products.length, icon: '📦' },
            { label: 'Itens em estoque', value: totalItems, icon: '🔢' },
            {
              label: 'Estoque baixo', value: lowStock, icon: '⚠️', critical: lowStock > 0
            },
          ].map(s => (
            <div key={s.label} className={`border rounded-xl p-5 transition-colors duration-300 ${card}`}>
              <div className="text-2xl mb-2 flex items-center gap-2">
                {s.icon}
                {s.critical && (
                  <span className="badge-critical inline-block w-2.5 h-2.5 bg-amber-400 rounded-full" />
                )}
              </div>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className={`${sub} text-sm mt-0.5`}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Value + Gráfico */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <div className="bg-gradient-to-r from-violet-600/20 to-violet-800/10 border border-violet-500/20 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className={`${sub} text-sm`}>Valor total do estoque</p>
              <p className="text-3xl font-bold mt-1">
                {totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            </div>
            <div className="w-12 h-12 bg-violet-600/30 rounded-xl flex items-center justify-center text-2xl">💰</div>
          </div>

          {chartData.length > 0 ? (
            <div className={`border rounded-xl p-5 transition-colors duration-300 ${card}`}>
              <p className={`text-sm font-medium mb-2 ${sub}`}>Estoque por categoria</p>
              <ResponsiveContainer width="100%" height={150}>
                <PieChart>
                  <Pie data={chartData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} dataKey="value" paddingAngle={3}>
                    {chartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#1e2535', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 8, color: '#f1f5f9', fontSize: 12 }}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className={`border rounded-xl p-5 flex items-center justify-center transition-colors duration-300 ${card}`}>
              <p className={`text-sm ${sub}`}>Adicione produtos com categorias para ver o gráfico</p>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            placeholder="Buscar por nome, categoria ou SKU..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            className={`flex-1 border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-violet-500 transition ${input}`}
          />
          {categories.length > 0 && (
            <select
              value={categoryFilter}
              onChange={e => { setCategoryFilter(e.target.value); setPage(1) }}
              className={`border rounded-lg px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-violet-500 transition ${input}`}
            >
              <option value="">Todas as categorias</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          )}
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
        <div className={`border rounded-xl overflow-hidden transition-colors duration-300 ${card}`}>
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : paginated.length === 0 ? (
            <div className={`text-center py-20 ${sub}`}>
              <div className="text-4xl mb-3">📭</div>
              <p>{search || categoryFilter ? 'Nenhum produto encontrado.' : 'Nenhum produto cadastrado ainda.'}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className={`border-b ${dark ? 'border-white/5' : 'border-slate-100'} ${sub} text-left`}>
                    <th className="px-5 py-3.5 font-medium">Produto</th>
                    <th className="px-5 py-3.5 font-medium">SKU</th>
                    <th className="px-5 py-3.5 font-medium">Categoria</th>
                    <th className="px-5 py-3.5 font-medium">Preço</th>
                    <th className="px-5 py-3.5 font-medium">Qtd</th>
                    <th className="px-5 py-3.5 font-medium">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((p, i) => (
                    <tr
                      key={p.id}
                      className={`row-animate border-b ${dark ? 'border-white/5 hover:bg-white/[0.02]' : 'border-slate-100 hover:bg-slate-50'} transition ${i === paginated.length - 1 ? 'border-b-0' : ''}`}
                      style={{ animationDelay: `${i * 40}ms` }}
                    >
                      <td className="px-5 py-4">
                        <div className="font-medium">{p.name}</div>
                        {p.description && <div className={`${sub} text-xs mt-0.5 truncate max-w-[200px]`}>{p.description}</div>}
                      </td>
                      <td className={`px-5 py-4 ${sub}`}>{p.sku ?? '—'}</td>
                      <td className="px-5 py-4">
                        {p.category
                          ? <span className="px-2.5 py-1 bg-violet-500/10 text-violet-300 rounded-full text-xs">{p.category}</span>
                          : '—'}
                      </td>
                      <td className="px-5 py-4 font-medium">
                        {p.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                      <td className="px-5 py-4">
                        {p.quantity <= 5 ? (
                          <span className="badge-critical inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-400/10 text-amber-400 rounded-full text-xs font-semibold">
                            ⚠️ {p.quantity}
                          </span>
                        ) : (
                          <span className="text-emerald-400 font-semibold">{p.quantity}</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            className={`p-1.5 rounded-lg transition ${sub} hover:text-violet-400 hover:bg-violet-500/10`}
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className={`p-1.5 rounded-lg transition ${sub} hover:text-red-400 hover:bg-red-500/10`}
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

        {/* Paginação */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4">
            <span className={`text-sm ${sub}`}>
              {filtered.length} produto{filtered.length !== 1 ? 's' : ''} · página {page} de {totalPages}
            </span>
            <div className="flex gap-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className={`px-3 py-1.5 text-sm rounded-lg border transition disabled:opacity-40 ${dark ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-100'}`}
              >
                ← Anterior
              </button>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className={`px-3 py-1.5 text-sm rounded-lg border transition disabled:opacity-40 ${dark ? 'border-white/10 hover:bg-white/5' : 'border-slate-200 hover:bg-slate-100'}`}
              >
                Próxima →
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal criar/editar */}
      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className={`border rounded-2xl p-6 w-full max-w-md shadow-2xl transition-colors ${dark ? 'bg-[#161b27] border-white/10' : 'bg-white border-slate-200'}`}>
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
                  <label className={`block text-xs mb-1 ${sub}`}>{f.label}</label>
                  <input
                    type={f.type}
                    placeholder={f.placeholder}
                    value={form[f.key as keyof typeof form]}
                    onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className={`w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-violet-500 transition text-sm ${input}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setModal(null)}
                className={`flex-1 py-2.5 rounded-lg transition text-sm ${dark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-100 hover:bg-slate-200'}`}
              >
                Cancelar
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name || !form.price || !form.quantity}
                className="flex-1 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white py-2.5 rounded-lg transition text-sm flex items-center justify-center"
              >
                {saving
                  ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal delete */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <div className={`border rounded-2xl p-6 w-full max-w-sm shadow-2xl text-center transition-colors ${dark ? 'bg-[#161b27] border-white/10' : 'bg-white border-slate-200'}`}>
            <div className="text-4xl mb-3">🗑️</div>
            <h3 className="text-lg font-semibold mb-2">Remover produto?</h3>
            <p className={`text-sm mb-6 ${sub}`}>Essa ação não pode ser desfeita.</p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className={`flex-1 py-2.5 rounded-lg transition text-sm ${dark ? 'bg-white/5 hover:bg-white/10' : 'bg-slate-100 hover:bg-slate-200'}`}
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