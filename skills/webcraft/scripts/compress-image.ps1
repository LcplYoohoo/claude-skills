# Resize + re-encode an image as JPEG for web use. Raw AI-generated renders
# commonly come back as 8-10MB PNGs, which is never acceptable as a shipped
# web asset.
#
# Usage:
#   powershell -File compress-image.ps1 -Source "raw.png" -Dest "final.jpg" -TargetWidth 1100 -Quality 78
#
# Guidance on TargetWidth by placement:
#   full-bleed hero        ~2400px
#   card/section background ~1100px
#   small icon               ~200px
#
# Guidance on Quality: start at 76-82. Check the resulting file size printed at
# the end -- if it's not well under 500KB (aside from a hero image, which can run
# a bit larger), re-run at a lower quality.

param(
  [Parameter(Mandatory=$true)][string]$Source,
  [Parameter(Mandatory=$true)][string]$Dest,
  [int]$TargetWidth = 1100,
  [long]$Quality = 78
)

Add-Type -AssemblyName System.Drawing

if (-not (Test-Path $Source)) {
  Write-Error "Source file not found: $Source"
  exit 1
}

$img = [System.Drawing.Image]::FromFile((Resolve-Path $Source))
$ratio = $TargetWidth / $img.Width
$targetHeight = [int]($img.Height * $ratio)

$bmp = New-Object System.Drawing.Bitmap $TargetWidth, $targetHeight
$graphics = [System.Drawing.Graphics]::FromImage($bmp)
$graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$graphics.DrawImage($img, 0, 0, $TargetWidth, $targetHeight)

$jpegCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters(1)
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $Quality)

# Write to a temp file first in case Source and Dest are the same path.
$tmp = "$Dest.tmp"
$bmp.Save($tmp, $jpegCodec, $encoderParams)

$graphics.Dispose()
$bmp.Dispose()
$img.Dispose()

Move-Item -Force $tmp $Dest

$srcSize = (Get-Item $Source).Length
$destSize = (Get-Item $Dest).Length
Write-Output "Source: $Source ($([math]::Round($srcSize/1MB,2)) MB)"
Write-Output "Dest:   $Dest ($([math]::Round($destSize/1KB,0)) KB)"
