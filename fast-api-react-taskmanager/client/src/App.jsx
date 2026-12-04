import { useState } from 'react'
import './App.css'
import useSwr from 'swr'

function App() {
  const {data, isLoading} = useSwr('/tasks')

  return (
    <>
    <div>Hello world</div>
    {isLoading? <div>Loading...</div> : <div>{data}</div>}
    </>
  )
}

export default App
