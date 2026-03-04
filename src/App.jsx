import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [name, setName] = useState("Name")
  const [title, setTitle] = useState("Title")
  const [description, setDescription] = useState("Description")
  const [image, setImage] = useState("")
  const [svgString, setSvgString] = useState("")

  const [uploads, setUploads] = useState([])


  useEffect(() => {
    const reader = new FileReader()
    if (!image) return;
    reader.readAsText(image)
    reader.onload = () => {
      // console.log("reader.result",)

      setSvgString(reader.result)
    }
  }, [image])

  useEffect(() => {
    console.log("name changed", name)
    if (!svgString) return;
    const parser = new DOMParser()
    const doc = parser.parseFromString(svgString, "image/svg+xml")
    const allTextElement = doc.querySelectorAll("text")
    allTextElement.forEach((textElement, index) => {
      if (index == 0) {
        textElement.textContent = name
      }
      if (index == 1) {
        textElement.textContent = title
      }
      if (index == 2) {
        textElement.textContent = description
      }
    })
    setSvgString(doc.documentElement.outerHTML)



  }, [name, title, description])



  function downloadPng() {
    try {
      const blob = new Blob([svgString], { type: "image/svg+xml" })
      const url = URL.createObjectURL(blob)

      const canvas = document.createElement("canvas")
      const ctx = canvas.getContext("2d")
      const img = new Image()
      img.src = url
      img.onload = () => {
        canvas.width = img.width
        canvas.height = img.height
        ctx.drawImage(img, 0, 0)
        const pngUrl = canvas.toDataURL("image/png")
        const a = document.createElement("a")
        a.href = pngUrl
        a.download = "image.png"




        async function sendImage() {
          const blob = await (await fetch(pngUrl)).blob();
          const formData = new FormData();
          formData.append("image", blob);
          const result = await fetch("http://localhost:3000/upload", {
            method: "POST",
            body: formData,
          });
          const data = await result.json()
          console.log(data)

          if (data?.message) {
            a.click()
          }

          await getUploads();
        }

        sendImage()

        // 

        URL.revokeObjectURL(url)
        URL.revokeObjectURL(pngUrl)
      }
    } catch (error) {
      console.log(error)
    }
  }

  async function getUploads() {
    const result = await fetch("http://localhost:3000/uploads")
    const data = await result.json()
    if (data?.files?.length > 0) {
      setUploads(prev => [...data.files])
    }

  }

  useEffect(() => {
    getUploads()
  }, [])


  console.log("get uploads", uploads)

  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "1000px", margin: "0 auto", padding: "10px" }}>
        <div> Svg Editor</div>
        <div>
          <input type="file" onChange={(e) => setImage(e.target.files[0])} />

        </div>
        <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", width: "max-content" }}>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} />
            <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} />
            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <div>SVG Preivew and Update SVG placeholder</div>
            <div title='editor'>
              {/* decode svg file from uploaded file and show it in svg */}

              {svgString && (
                <div dangerouslySetInnerHTML={{ __html: svgString }} />
              )}

            </div>
          </div>
        </div>




        <button onClick={downloadPng}>
          Download PNG
        </button>


        <div>
          <ul>
            {uploads && uploads?.length > 0 && uploads.map((upload, index) => (

              <li key={upload.id}>
                <a href={`http://localhost:3000/view/?file=${upload.file_name}`} target='_blank'>{upload.file_name}</a>
              </li>

            ))}
          </ul>
        </div>
      </div>
    </>
  )
}

export default App
