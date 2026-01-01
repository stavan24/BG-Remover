const imgInput = document.getElementById("imgInput");
const removeBtn = document.getElementById("removeBtn");
const outputBox = document.getElementById("outputBox");
const downloadBtn = document.getElementById("downloadBtn");

let processedImage = null;

// Load BodyPix model once
let net;
bodyPix.load().then(model => {
  net = model;
  console.log("BodyPix model loaded!");
});

removeBtn.addEventListener("click", async () => {
  const file = imgInput.files[0];
  if(!file) return alert("Select an image first!");

  const img = new Image();
  img.src = URL.createObjectURL(file);

  img.onload = async () => {
    outputBox.innerHTML = "<span>Processing...</span>";
    
    const segmentation = await net.segmentPerson(img, {
      internalResolution: 'medium',
      segmentationThreshold: 0.7
    });

    // Create canvas
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");

    // Draw transparent background
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const imageData = ctx.createImageData(canvas.width, canvas.height);
    const pixels = imageData.data;
    const inputCanvas = document.createElement("canvas");
    inputCanvas.width = img.width;
    inputCanvas.height = img.height;
    const inputCtx = inputCanvas.getContext("2d");
    inputCtx.drawImage(img, 0, 0);
    const imgPixels = inputCtx.getImageData(0, 0, img.width, img.height).data;

    for(let i=0; i<segmentation.data.length; i++){
      const offset = i*4;
      if(segmentation.data[i] === 1){ // person pixel
        pixels[offset] = imgPixels[offset];
        pixels[offset+1] = imgPixels[offset+1];
        pixels[offset+2] = imgPixels[offset+2];
        pixels[offset+3] = imgPixels[offset+3];
      } else {
        pixels[offset+3] = 0; // make background transparent
      }
    }

    ctx.putImageData(imageData, 0, 0);
    processedImage = canvas.toDataURL("image/png");

    outputBox.innerHTML = "";
    const outImg = document.createElement("img");
    outImg.src = processedImage;
    outputBox.appendChild(outImg);
  }
});

// DOWNLOAD
downloadBtn.addEventListener("click", () => {
  if(!processedImage) return alert("No processed image!");
  const a = document.createElement("a");
  a.href = processedImage;
  a.download = "removed_bg.png";
  a.click();
});
