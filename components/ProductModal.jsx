'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

const getOptValue = (opt) => { if (!opt) return ''; return typeof opt === 'string' ? opt : (opt.value ?? '') }
const isOptDisabled = (opt) => typeof opt === 'object' && opt && opt.disabled === true

const WHATSAPP_NUMBER = '94776970864'
const PHONE_DISPLAY = '+94 77 697 0864'

const buildQuoteMessage = (product, selected, selectedSubColor) => {
  const lines = (product?.variants || [])
    .map((v) => {
      const val = selected[v.name]
      if (!val) return null
      const sub = selectedSubColor[v.name]
      return `• ${v.name}: ${val}${sub ? ` (${sub})` : ''}`
    })
    .filter(Boolean)
  return [
    'Hello Euro Lanka!',
    '',
    `I'd like a price quote for *${product?.name}*${product?.category ? ` (${product.category})` : ''}.`,
    ...(lines.length ? ['', ...lines] : []),
    '',
    'Quantity: ',
  ].join('\n')
}

const buildInitialSelected = (product) => {
  const initial = {}
  product?.variants?.forEach((v) => {
    const first = v.options[0]
    initial[v.name] = v.type === 'color' ? first?.label : getOptValue(first)
  })
  return initial
}

const buildInitialSubColor = (product) => {
  const sel = buildInitialSelected(product)
  const initial = {}
  product?.variants?.forEach((v) => {
    if (v.type !== 'color') {
      const opt = v.options?.find(o => getOptValue(o) === sel[v.name])
      if (opt?.colors?.length > 0) initial[v.name] = opt.colors[0]?.label ?? ''
    }
  })
  return initial
}

export default function ProductModal({ product, onClose }) {
  const [imgError, setImgError] = useState(false)
  const [activeImg, setActiveImg] = useState(product?.img)
  const [selected, setSelected] = useState(() => buildInitialSelected(product))
  const [selectedSubColor, setSelectedSubColor] = useState(() => buildInitialSubColor(product))
  const [lastChanged, setLastChanged] = useState(null)

  useEffect(() => {
    if (!product) return
    setActiveImg(product.img)
    setImgError(false)
    setSelected(buildInitialSelected(product))
    setSelectedSubColor(buildInitialSubColor(product))
    setLastChanged(null)
  }, [product])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  const handleColorSelect = (variantName, opt) => {
    setSelected((s) => ({ ...s, [variantName]: opt.label }))
    setLastChanged(variantName)
    setImgError(false)
    setActiveImg(opt.img || product.img)
  }

  const handleSubColorSelect = (variantName, subColor) => {
    setSelectedSubColor(s => ({ ...s, [variantName]: subColor.label }))
    setLastChanged(variantName)
    setImgError(false)
    setActiveImg(subColor.img || product.img)
  }

  if (!product) return null

  return (
    <AnimatePresence>
      <motion.div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

        <motion.div className="relative z-10 w-full sm:max-w-3xl glass-card overflow-hidden max-h-[92vh] sm:max-h-[90vh] flex flex-col rounded-t-2xl sm:rounded-2xl"
          initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }} transition={{ duration: 0.3, ease: 'easeOut' }}
          onClick={(e) => e.stopPropagation()}>

          {/* Mobile drag handle */}
          <div className="sm:hidden flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </div>

          <button onClick={onClose}
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full glass border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:border-sky-500/40 transition-all duration-200 text-lg"
            aria-label="Close">✕</button>

          <div className="flex flex-col sm:flex-row overflow-y-auto overscroll-contain">
            <div className="relative sm:w-2/5 h-56 sm:h-auto flex-shrink-0 overflow-hidden bg-gradient-to-br from-sky-900/40 to-blue-900/40">
              <AnimatePresence mode="wait">
                <motion.div key={activeImg} className="absolute inset-0"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  {activeImg && !imgError ? (
                    <img src={activeImg} alt={product.name} onError={() => setImgError(true)} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-8xl">{product.emoji}</div>
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-black/20 pointer-events-none" />
            </div>

            <div className="flex-1 p-5 sm:p-7 flex flex-col gap-4 overflow-y-auto">
              <span className="self-start px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30">
                {product.category}
              </span>
              <h2 className="text-2xl font-black text-white leading-tight pr-10">{product.name}</h2>

              {product.description && (
                <p className="text-slate-300 text-sm leading-relaxed">{product.description}</p>
              )}

              {product.variants?.length > 0 && (
                <div className="h-px bg-gradient-to-r from-sky-500/30 to-transparent" />
              )}

              {product.variants?.map((variant) => {
                const selectedOpt = variant.type === 'color'
                  ? variant.options.find(o => o.label === selected[variant.name])
                  : variant.options.find(o => getOptValue(o) === selected[variant.name])
                const selectedSubColorOpt = (variant.type !== 'color' && selectedOpt?.colors?.length > 0)
                  ? selectedOpt.colors.find(c => c.label === selectedSubColor[variant.name])
                  : null
                const selectedIsDisabled = isOptDisabled(selectedOpt) || (selectedSubColorOpt?.disabled === true)
                return (
                  <div key={variant.name} className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-sm flex-wrap">
                      <span className="text-slate-300 font-semibold">{variant.name}</span>
                      <span className="text-slate-600">·</span>
                      <span className={`font-medium ${selectedIsDisabled ? 'text-slate-500 line-through' : 'text-sky-400'}`}>
                        {selected[variant.name]}{selectedSubColorOpt ? ` · ${selectedSubColorOpt.label}` : ''}
                      </span>
                      {selectedIsDisabled && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30 leading-none">Out of Stock</span>
                      )}
                    </div>

                    {variant.type === 'color' && (
                      <div className="flex flex-wrap gap-2.5">
                        {variant.options.map((opt) => {
                          const disabled = isOptDisabled(opt)
                          return (
                            <button key={opt.label} title={disabled ? `${opt.label} — Out of Stock` : opt.label}
                              onClick={() => !disabled && handleColorSelect(variant.name, opt)}
                              className={`relative w-8 h-8 rounded-full transition-all duration-200 focus:outline-none flex-shrink-0 ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                              style={{ backgroundColor: opt.hex }}>
                              {selected[variant.name] === opt.label && !disabled && (
                                <>
                                  <span className="absolute inset-0 rounded-full" style={{ boxShadow: '0 0 0 2px #0ea5e9' }} />
                                  <span className="absolute inset-0 flex items-center justify-center text-white text-[10px] font-bold drop-shadow">✓</span>
                                </>
                              )}
                              {disabled && (
                                <span className="absolute inset-0 rounded-full overflow-hidden flex items-center justify-center">
                                  <span className="absolute w-[130%] h-[2px] bg-white/70 rotate-45" />
                                  <span className="absolute w-[130%] h-[2px] bg-white/70 -rotate-45" />
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    )}

                    {variant.type === 'size' && (
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-2">
                          {variant.options.map((opt) => {
                            const val = getOptValue(opt)
                            const disabled = isOptDisabled(opt)
                            const isActive = selected[variant.name] === val
                            return (
                              <button key={val} onClick={() => {
                                if (!disabled) {
                                  setSelected((s) => ({ ...s, [variant.name]: val }))
                                  setLastChanged(variant.name)
                                  const firstColor = (typeof opt === 'object' ? opt.colors?.[0]?.label : undefined) ?? ''
                                  setSelectedSubColor(s => ({ ...s, [variant.name]: firstColor }))
                                }
                              }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                                  disabled ? 'border-white/5 text-slate-600 cursor-not-allowed line-through'
                                    : isActive ? 'bg-sky-500 border-sky-400 text-white shadow-lg shadow-sky-500/25'
                                    : 'glass border-white/10 text-slate-300 hover:border-sky-500/40 hover:text-white'
                                }`}>{val}</button>
                            )
                          })}
                        </div>
                        {(() => {
                          const selOpt = variant.options.find(o => getOptValue(o) === selected[variant.name])
                          if (!selOpt?.colors?.length) return null
                          return (
                            <div className="flex flex-col gap-2">
                              <span className="text-xs text-slate-500">{selectedSubColor[variant.name] || '—'}</span>
                              <div className="flex flex-wrap gap-2">
                                {selOpt.colors.map((c) => {
                                  const dis = c.disabled === true
                                  const isAct = selectedSubColor[variant.name] === c.label
                                  return (
                                    <button key={c.label} title={dis ? `${c.label} — Out of Stock` : c.label}
                                      onClick={() => !dis && handleSubColorSelect(variant.name, c)}
                                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                                        dis ? 'border-white/5 text-slate-600 cursor-not-allowed line-through'
                                          : isAct ? 'bg-sky-500 border-sky-400 text-white shadow-lg shadow-sky-500/25'
                                          : 'glass border-white/10 text-slate-300 hover:border-sky-500/40 hover:text-white'
                                      }`}>
                                      {c.hex && (
                                        <span className="w-3 h-3 rounded-full flex-shrink-0 border border-white/20" style={{ backgroundColor: c.hex }} />
                                      )}
                                      {c.label}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })()}
                      </div>
                    )}

                    {variant.type === 'type' && (
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-2">
                          {variant.options.map((opt) => {
                            const val = getOptValue(opt)
                            const disabled = isOptDisabled(opt)
                            const isActive = selected[variant.name] === val
                            return (
                              <button key={val} onClick={() => {
                                if (!disabled) {
                                  setSelected((s) => ({ ...s, [variant.name]: val }))
                                  setLastChanged(variant.name)
                                  const firstColor = (typeof opt === 'object' ? opt.colors?.[0]?.label : undefined) ?? ''
                                  setSelectedSubColor(s => ({ ...s, [variant.name]: firstColor }))
                                }
                              }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                                  disabled ? 'border-white/5 text-slate-600 cursor-not-allowed line-through'
                                    : isActive ? 'bg-gradient-to-r from-sky-500 to-blue-600 border-transparent text-white shadow-lg shadow-sky-500/25'
                                    : 'glass border-white/10 text-slate-300 hover:border-sky-500/40 hover:text-white'
                                }`}>{val}</button>
                            )
                          })}
                        </div>
                        {(() => {
                          const selOpt = variant.options.find(o => getOptValue(o) === selected[variant.name])
                          if (!selOpt?.colors?.length) return null
                          return (
                            <div className="flex flex-col gap-2">
                              <span className="text-xs text-slate-500">{selectedSubColor[variant.name] || '—'}</span>
                              <div className="flex flex-wrap gap-2">
                                {selOpt.colors.map((c) => {
                                  const dis = c.disabled === true
                                  const isAct = selectedSubColor[variant.name] === c.label
                                  return (
                                    <button key={c.label} title={dis ? `${c.label} — Out of Stock` : c.label}
                                      onClick={() => !dis && handleSubColorSelect(variant.name, c)}
                                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all duration-200 ${
                                        dis ? 'border-white/5 text-slate-600 cursor-not-allowed line-through'
                                          : isAct ? 'bg-gradient-to-r from-sky-500 to-blue-600 border-transparent text-white shadow-lg shadow-sky-500/25'
                                          : 'glass border-white/10 text-slate-300 hover:border-sky-500/40 hover:text-white'
                                      }`}>
                                      {c.hex && (
                                        <span className="w-3 h-3 rounded-full flex-shrink-0 border border-white/20" style={{ backgroundColor: c.hex }} />
                                      )}
                                      {c.label}
                                    </button>
                                  )
                                })}
                              </div>
                            </div>
                          )
                        })()}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Price on request — replaces the old price display */}
              <div className="mt-auto rounded-2xl border border-sky-500/20 bg-gradient-to-br from-sky-500/10 to-blue-600/5 p-4 sm:p-5 flex flex-col gap-3">
                <div>
                  <p className="text-white font-bold">Price on request</p>
                  <p className="text-slate-400 text-xs leading-relaxed mt-1">
                    Pricing depends on quantity and finish. Send us your selection and we'll reply with a quote — bulk orders get better rates.
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-2">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildQuoteMessage(product, selected, selectedSubColor))}`}
                    target="_blank" rel="noopener noreferrer"
                    className="glow-btn flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-sky-500 to-blue-600">
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z" />
                    </svg>
                    Get a quote on WhatsApp
                  </a>
                  <a href={`tel:+${WHATSAPP_NUMBER}`}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold glass border border-white/10 text-slate-200 hover:border-sky-500/40 hover:text-white transition-colors">
                    📞 <span className="sm:hidden">{PHONE_DISPLAY}</span><span className="hidden sm:inline">Call</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Quality Inspected</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Direct Import</span>
                <span className="flex items-center gap-1.5"><span className="text-green-400">✓</span> Bulk Orders Welcome</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
