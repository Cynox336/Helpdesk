import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Navigate, useLocation } from 'react-router'
import { z } from 'zod'
import { signIn, signInDemo } from '../api/auth'
import { useAuth } from '../auth/authContext'
import { roleLabels } from '../lib/labels'
import { usePageTitle } from '../lib/usePageTitle'
import type { Role } from '../types/profile'

const loginSchema = z.object({
  email: z.email('Escribe un correo válido.'),
  password: z.string().min(1, 'Escribe tu contraseña.'),
})

type LoginValues = z.infer<typeof loginSchema>
type LoginRequest = LoginValues | { demo: Role }

const DEMO_ROLES: Role[] = ['agente', 'supervisor']
const demoEnabled = Boolean(import.meta.env.VITE_DEMO_PASSWORD)

const fieldClass =
  'rounded-md border border-amber-900 bg-stone-950 px-3 py-2 text-stone-100 aria-invalid:border-red-400'

export function LoginPage() {
  usePageTitle('Entrar')
  const auth = useAuth()
  const location = useLocation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })
  const login = useMutation({
    mutationFn: (request: LoginRequest) =>
      'demo' in request ? signInDemo(request.demo) : signIn(request.email, request.password),
  })

  if (auth.status === 'loading') {
    return <p className="text-stone-400">Abriendo las puertas del gremio…</p>
  }
  if (auth.status !== 'signedOut') {
    return <Navigate to={location.state?.from ?? '/tickets'} replace />
  }

  return (
    <section className="mx-auto max-w-md rounded-lg border-2 border-amber-800 bg-stone-900 p-6 shadow-lg shadow-black/50">
      <h1 className="mb-1 font-display text-2xl font-bold text-amber-300">Entrar al gremio</h1>
      <p className="mb-6 text-sm text-stone-300">Identifícate para consultar el tablón de incidencias.</p>

      <form
        noValidate
        onSubmit={handleSubmit((values) => login.mutate(values))}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor="email">Correo</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email && 'email-error'}
            className={fieldClass}
            {...register('email')}
          />
          {errors.email && (
            <p id="email-error" className="text-red-400">
              {errors.email.message}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-1 text-sm">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            aria-describedby={errors.password && 'password-error'}
            className={fieldClass}
            {...register('password')}
          />
          {errors.password && (
            <p id="password-error" className="text-red-400">
              {errors.password.message}
            </p>
          )}
        </div>
        {login.isError && (
          <p role="alert" className="text-sm text-red-400">
            {login.error.message}
          </p>
        )}
        <button
          type="submit"
          disabled={login.isPending}
          className="rounded-md bg-amber-300 px-3 py-2 font-medium text-stone-950 hover:bg-amber-200 disabled:opacity-50"
        >
          {login.isPending ? 'Entrando…' : 'Entrar'}
        </button>
      </form>

      {demoEnabled && (
        <div className="mt-6 flex flex-col gap-3 border-t border-stone-700 pt-6">
          <p className="text-sm text-stone-300">¿Solo estás de visita? Prueba con una cuenta de demostración.</p>
          {DEMO_ROLES.map((role) => (
            <button
              key={role}
              type="button"
              disabled={login.isPending}
              onClick={() => login.mutate({ demo: role })}
              className="rounded-md border border-amber-700 px-3 py-2 text-sm text-amber-200 hover:bg-stone-800 disabled:opacity-50"
            >
              Entrar como {roleLabels[role].toLowerCase()} demo
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
