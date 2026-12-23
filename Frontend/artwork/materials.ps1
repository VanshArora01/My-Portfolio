# Load the embedded base-color maps for the offline 3D renderer.
Add-Type -AssemblyName System.Drawing
foreach ($part in 0, 1, 3, 4, 5) {
    $tex = [Drawing.Bitmap]::new((Join-Path $env:VA_MATS "mat$part"))
    $rectangle = [Drawing.Rectangle]::new(0,0,$tex.Width,$tex.Height)
    $data = $tex.LockBits($rectangle,[Drawing.Imaging.ImageLockMode]::ReadOnly,[Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $buffer = [byte[]]::new($data.Stride * $tex.Height + 8)
    [BitConverter]::GetBytes($tex.Width).CopyTo($buffer,0)
    [BitConverter]::GetBytes($tex.Height).CopyTo($buffer,4)
    [Runtime.InteropServices.Marshal]::Copy($data.Scan0,$buffer,8,$buffer.Length-8)
    [IO.File]::WriteAllBytes((Join-Path $env:VA_MATS "rgba$part"),$buffer)
    $tex.UnlockBits($data)
    $tex.Dispose()
}
