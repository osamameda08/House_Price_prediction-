import { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const NEIGHBORHOODS = ['NAmes', 'CollgCr', 'OldTown', 'Edwards', 'Somerst', 'Gilbert', 'NridgHt', 'Sawyer', 'NWAmes', 'BrkSide']
const HOUSE_STYLES = ['1Story', '2Story', '1.5Fin', 'SLvl']
const GARAGE_TYPES = ['Attchd', 'Detchd', 'BuiltIn', 'None']
const KITCHEN_QUAL = ['Ex', 'Gd', 'TA', 'Fa']

const initialState = {
  Neighborhood: 'CollgCr',
  HouseStyle: '2Story',
  MSSubClass: 60,
  MoSold: 6,
  YrSold: 2009,
  LotArea: 9000,
  LotFrontage: 70,
  '1stFlrSF': 1000,
  '2ndFlrSF': 600,
  GrLivArea: 1600,
  TotalBsmtSF: 900,
  BedroomAbvGr: 3,
  TotRmsAbvGrd: 7,
  FullBath: 2,
  HalfBath: 1,
  OverallQual: 6,
  OverallCond: 5,
  YearBuilt: 2000,
  YearRemodAdd: 2005,
  KitchenQual: 'TA',
  MasVnrArea: 0,
  Fireplaces: 1,
  GarageType: 'Attchd',
  GarageCars: 2,
  GarageArea: 470,
  WoodDeckSF: 0,
  OpenPorchSF: 40,
  PoolArea: 0,
  CentralAir: 1,
}

const numberFields = new Set([
  'MSSubClass', 'MoSold', 'YrSold', 'LotArea', 'LotFrontage', '1stFlrSF', '2ndFlrSF',
  'GrLivArea', 'TotalBsmtSF', 'BedroomAbvGr', 'TotRmsAbvGrd', 'FullBath', 'HalfBath',
  'OverallQual', 'OverallCond', 'YearBuilt', 'YearRemodAdd', 'MasVnrArea', 'Fireplaces',
  'GarageCars', 'GarageArea', 'WoodDeckSF', 'OpenPorchSF', 'PoolArea',
])

function Field({ label, name, value, onChange, type = 'number', options, min, step }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {options ? (
        <select id={name} name={name} value={value} onChange={onChange}>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      ) : (
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          min={min}
          step={step}
          onChange={onChange}
        />
      )}
    </div>
  )
}

export default function App() {
  const [form, setForm] = useState(initialState)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({
      ...prev,
      [name]: numberFields.has(name) ? Number(value) : name === 'CentralAir' ? Number(value) : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const res = await fetch(`${API_URL}/predict`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const detail = await res.json().catch(() => ({}))
        throw new Error(detail.detail || `Request failed (${res.status})`)
      }
      const data = await res.json()
      setResult(data.predicted_price)
    } catch (err) {
      setError(err.message || 'Something went wrong while contacting the API.')
    } finally {
      setLoading(false)
    }
  }

  const formatted = result != null
    ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(result)
    : null

  return (
    <div className="app-shell">
      <div className="header">
        <div>
          <div className="eyebrow">Automated Valuation Model</div>
          <h1>House Price Appraisal</h1>
        </div>
        <p>Enter the property's specifications and the regression model trained in the notebook will return an estimated sale price.</p>
      </div>

      <div className="layout">
        <aside className="blueprint-panel">
          <svg viewBox="0 0 300 220">
            <path className="house-line" d="M30 180 L30 100 L150 30 L270 100 L270 180 Z" />
            <path className="house-line" d="M30 100 L270 100" style={{ animationDelay: '0.2s' }} />
            <path className="house-line" d="M120 180 L120 120 L180 120 L180 180" style={{ animationDelay: '0.4s' }} />
            <path className="house-line" d="M55 130 L85 130 L85 155 L55 155 Z" style={{ animationDelay: '0.6s' }} />
            <path className="house-line" d="M215 130 L245 130 L245 155 L215 155 Z" style={{ animationDelay: '0.6s' }} />
            <text x="150" y="205" textAnchor="middle" className="dim-label">GrLivArea · TotalBsmtSF · OverallQual</text>
          </svg>

          <div className="result-stamp">
            <div className="label">Estimated Value</div>
            {error && <div className="error-box">{error}</div>}
            {!error && formatted && (
              <div className="stamp-seal">
                <span className="price">{formatted}</span>
                <span className="caption">Model estimate</span>
              </div>
            )}
            {!error && !formatted && (
              <div className="stamp-placeholder">
                {loading ? 'Appraising…' : 'Fill in the form and submit to see the estimate'}
              </div>
            )}
          </div>
        </aside>

        <form onSubmit={handleSubmit}>
          <div className="section">
            <h2>Size &amp; Layout</h2>
            <div className="grid">
              <Field label="Lot area (sq ft)" name="LotArea" value={form.LotArea} onChange={handleChange} />
              <Field label="Lot frontage (ft)" name="LotFrontage" value={form.LotFrontage} onChange={handleChange} />
              <Field label="1st floor (sq ft)" name="1stFlrSF" value={form['1stFlrSF']} onChange={handleChange} />
              <Field label="2nd floor (sq ft)" name="2ndFlrSF" value={form['2ndFlrSF']} onChange={handleChange} />
              <Field label="Above-grade living area" name="GrLivArea" value={form.GrLivArea} onChange={handleChange} />
              <Field label="Basement area (sq ft)" name="TotalBsmtSF" value={form.TotalBsmtSF} onChange={handleChange} />
              <Field label="Bedrooms" name="BedroomAbvGr" value={form.BedroomAbvGr} onChange={handleChange} />
              <Field label="Rooms above grade" name="TotRmsAbvGrd" value={form.TotRmsAbvGrd} onChange={handleChange} />
              <Field label="Full bathrooms" name="FullBath" value={form.FullBath} onChange={handleChange} />
              <Field label="Half bathrooms" name="HalfBath" value={form.HalfBath} onChange={handleChange} />
            </div>
          </div>

          <div className="section">
            <h2>Quality &amp; Age</h2>
            <div className="grid">
              <Field label="Overall quality (1-10)" name="OverallQual" value={form.OverallQual} onChange={handleChange} min={1} />
              <Field label="Overall condition (1-10)" name="OverallCond" value={form.OverallCond} onChange={handleChange} min={1} />
              <Field label="Year built" name="YearBuilt" value={form.YearBuilt} onChange={handleChange} />
              <Field label="Year remodeled" name="YearRemodAdd" value={form.YearRemodAdd} onChange={handleChange} />
              <Field label="Kitchen quality" name="KitchenQual" value={form.KitchenQual} onChange={handleChange} options={KITCHEN_QUAL} />
              <Field label="Masonry veneer area" name="MasVnrArea" value={form.MasVnrArea} onChange={handleChange} />
            </div>
          </div>

          <div className="submit-row">
            <button className="submit" type="submit" disabled={loading}>
              {loading ? 'Appraising…' : 'Get estimate'}
            </button>
            <span className="hint api-note">Calling <code>{API_URL}/predict</code></span>
          </div>
        </form>
      </div>

      <footer className="foot">
        <span>House Price Prediction · scikit-learn + FastAPI + React</span>
        <span>Swagger docs at {API_URL}/docs</span>
      </footer>
    </div>
  )
}
