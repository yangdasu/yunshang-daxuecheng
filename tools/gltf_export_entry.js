import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

window.exportCampusGlb = async function exportCampusGlb() {
  const exporter = new GLTFExporter()
  return await exporter.parseAsync(window.snowTest.town.scene, {
    binary: true,
    onlyVisible: true,
    trs: false,
    includeCustomExtensions: false
  })
}
