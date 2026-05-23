import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/axios'

interface Profile {
  id: string
  name: string
  email: string
  createdAt: string
}

export default function Profile() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [name, setName] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [savingProfile, setSavingProfile] = useState(false)
  const [savingPassword, setSavingPassword] = useState(false)

  useEffect(() => {
    api.get('/users/me').then(({ data }) => {
      setProfile(data)
      setName(data.name)
    }).catch(() => toast.error('Erro ao carregar perfil.'))
  }, [])

  async function handleSaveName() {
    if (!name.trim()) return
    setSavingProfile(true)
    try {
      const { data } = await api.patch('/users/me', { name })
      setProfile(data)
      toast.success('Nome atualizado!')
    } catch {
      toast.error('Erro ao atualizar nome.')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleSavePassword() {
    if (!currentPassword || !newPassword) return
    if (newPassword.length < 6) {
      toast.error('A nova senha deve ter pelo menos 6 caracteres.')
      return
    }
    setSavingPassword(true)
    try {
      await api.patch('/users/me', { currentPassword, newPassword })
      toast.success('Senha alterada com sucesso!')
      setCurrentPassword('')
      setNewPassword('')
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Erro ao alterar senha.')
    } finally {
      setSavingPassword(false)
    }
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0f1117]">
        <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const memberSince = new Date(profile.createdAt).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'long', year: 'numeric',
  })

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
          onClick={() => navigate('/dashboard')}
          className="text-sm text-slate-400 hover:text-white flex items-center gap-1.5 transition"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Voltar
        </button>
      </nav>

      <div className="max-w-2xl mx-auto px-6 py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">Perfil</h1>
          <p className="text-slate-400 text-sm mt-1">Gerencie suas informações pessoais</p>
        </div>

        {/* Avatar + info */}
        <div className="bg-[#161b27] border border-white/5 rounded-2xl p-6 mb-6 flex items-center gap-5">
          <div className="w-16 h-16 bg-violet-600 rounded-2xl flex items-center justify-center text-2xl font-bold flex-shrink-0">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="text-lg font-semibold">{profile.name}</div>
            <div className="text-slate-400 text-sm">{profile.email}</div>
            <div className="text-slate-500 text-xs mt-1">Membro desde {memberSince}</div>
          </div>
        </div>

        {/* Alterar nome */}
        <div className="bg-[#161b27] border border-white/5 rounded-2xl p-6 mb-6">
          <h2 className="text-base font-semibold mb-4">Informações gerais</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Nome</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-[#0f1117] border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">E-mail</label>
              <input
                type="email"
                value={profile.email}
                disabled
                className="w-full bg-[#0f1117] border border-white/5 rounded-lg px-4 py-2.5 text-slate-500 cursor-not-allowed"
              />
              <p className="text-xs text-slate-600 mt-1">O e-mail não pode ser alterado.</p>
            </div>
            <button
              onClick={handleSaveName}
              disabled={savingProfile || !name.trim() || name === profile.name}
              className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-5 py-2.5 rounded-lg transition flex items-center gap-2 text-sm"
            >
              {savingProfile
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Salvar nome'}
            </button>
          </div>
        </div>

        {/* Alterar senha */}
        <div className="bg-[#161b27] border border-white/5 rounded-2xl p-6">
          <h2 className="text-base font-semibold mb-4">Alterar senha</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Senha atual</label>
              <input
                type="password"
                value={currentPassword}
                onChange={e => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0f1117] border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1.5">Nova senha</label>
              <input
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full bg-[#0f1117] border border-white/10 rounded-lg px-4 py-2.5 text-white placeholder-slate-600 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition"
              />
            </div>
            <button
              onClick={handleSavePassword}
              disabled={savingPassword || !currentPassword || !newPassword}
              className="bg-violet-600 hover:bg-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-5 py-2.5 rounded-lg transition flex items-center gap-2 text-sm"
            >
              {savingPassword
                ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Alterar senha'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}