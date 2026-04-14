import Grid from './components/Grid'

export default function App() {
  return (
    <div className="h-full flex items-center justify-center p-4">
      <Grid rows={8} cols={8} />
    </div>
  )
}
