import React from 'react'

const svgComponent = ({ svgString }) => {
    return (
        <div dangerouslySetInnerHTML={{ __html: svgString }} />
    )
}

export default svgComponent


//  <button onClick={() => {
//           const blob = new Blob([svgString], { type: "image/svg+xml" })
//           const url = URL.createObjectURL(blob)
//           const a = document.createElement("a")
//           a.href = url
//           a.download = "image.svg"
//           a.click()
//         }}>Download</button>