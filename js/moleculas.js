// Entrenador de Lewis y geometría · moléculas e iones
// Química revisada por la mesa (21-12-2026): ángulos de tablas, formas RPECV,
// polaridad (fuera O3 y CO), octeto incompleto y expandido, resonancia.
//
// at: símbolos; si hay un átomo central (c), va primero y los demás se unen a él.
// a2: ángulos de los vecinos en el dibujo plano (grados; 0 derecha, 90 abajo).
// pos/en: posiciones y enlaces a mano (dos centros, H2SO4).
// forma: la del átomo central o la de «sobre» (dos centros); se comprueba con
// las regiones de electrones que salen de la estructura de Lewis.
// ang: [valor de tablas, ángulo] · polar: true/false/null (null: no se pregunta)
// hib: del central (solo sp, sp2, sp3) · trampa: el orden de la fórmula engaña
// ambas: valen la forma con octeto y cargas formales y la de octeto expandido
// exp: el central pasa de 8 · q: carga del ion
(function () {
  'use strict';
  var L = [
    // ---------- Octeto con enlaces sencillos ----------
    { id: 'h2', fam: 'sen', f: 'H<sub>2</sub>', n: 'el hidrógeno', at: 'H H', forma: 'lineal', polar: false },
    { id: 'cl2', fam: 'sen', f: 'Cl<sub>2</sub>', n: 'el cloro', at: 'Cl Cl', forma: 'lineal', polar: false },
    { id: 'hcl', fam: 'sen', f: 'HCl', n: 'el cloruro de hidrógeno', at: 'H Cl', forma: 'lineal', polar: true },
    { id: 'hf', fam: 'sen', f: 'HF', n: 'el fluoruro de hidrógeno', at: 'H F', forma: 'lineal', polar: true },
    { id: 'h2o', fam: 'sen', f: 'H<sub>2</sub>O', n: 'el agua', at: 'O H H', c: 0, forma: 'angular', ang: [104.5, 'H–O–H'], polar: true, hib: 'sp3' },
    { id: 'nh3', fam: 'sen', f: 'NH<sub>3</sub>', n: 'el amoniaco', at: 'N H H H', c: 0, forma: 'piramidal', ang: [107, 'H–N–H'], polar: true, hib: 'sp3' },
    { id: 'ch4', fam: 'sen', f: 'CH<sub>4</sub>', n: 'el metano', at: 'C H H H H', c: 0, forma: 'tetraedrica', ang: [109.5, 'H–C–H'], polar: false, hib: 'sp3' },
    { id: 'ccl4', fam: 'sen', f: 'CCl<sub>4</sub>', n: 'el tetracloruro de carbono', at: 'C Cl Cl Cl Cl', c: 0, forma: 'tetraedrica', ang: [109.5, 'Cl–C–Cl'], polar: false, hib: 'sp3' },
    { id: 'ch2cl2', fam: 'sen', f: 'CH<sub>2</sub>Cl<sub>2</sub>', n: 'el diclorometano', at: 'C H H Cl Cl', c: 0, forma: 'tetraedrica', polar: true, hib: 'sp3' },
    { id: 'chcl3', fam: 'sen', f: 'CHCl<sub>3</sub>', n: 'el triclorometano', at: 'C Cl Cl H Cl', c: 0, forma: 'tetraedrica', polar: true, hib: 'sp3' },
    { id: 'sih4', fam: 'sen', f: 'SiH<sub>4</sub>', n: 'el silano', at: 'Si H H H H', c: 0, forma: 'tetraedrica', ang: [109.5, 'H–Si–H'], polar: false, hib: 'sp3' },
    { id: 'nf3', fam: 'sen', f: 'NF<sub>3</sub>', n: 'el trifluoruro de nitrógeno', at: 'N F F F', c: 0, forma: 'piramidal', ang: [102, 'F–N–F'], polar: true, hib: 'sp3' },
    { id: 'pcl3', fam: 'sen', f: 'PCl<sub>3</sub>', n: 'el tricloruro de fósforo', at: 'P Cl Cl Cl', c: 0, forma: 'piramidal', ang: [100, 'Cl–P–Cl'], polar: true, hib: 'sp3' },
    { id: 'ph3', fam: 'sen', f: 'PH<sub>3</sub>', n: 'el fosfano', at: 'P H H H', c: 0, forma: 'piramidal', ang: [93.5, 'H–P–H'], polar: null, hib: null },
    { id: 'h2s', fam: 'sen', f: 'H<sub>2</sub>S', n: 'el sulfuro de hidrógeno', at: 'S H H', c: 0, forma: 'angular', ang: [92, 'H–S–H'], polar: true, hib: null },
    { id: 'of2', fam: 'sen', f: 'OF<sub>2</sub>', n: 'el difluoruro de oxígeno', at: 'O F F', c: 0, forma: 'angular', ang: [103, 'F–O–F'], polar: true, hib: 'sp3' },
    { id: 'ocl2', fam: 'sen', f: 'OCl<sub>2</sub>', n: 'el dicloruro de oxígeno', at: 'O Cl Cl', c: 0, forma: 'angular', ang: [111, 'Cl–O–Cl'], polar: true, hib: 'sp3',
      angTxt: 'Los pares libres cierran el ángulo, pero los dos Cl son grandes y se estorban: lo abren hasta 111°.' },
    { id: 'hocl', fam: 'sen', f: 'HOCl', n: 'el ácido hipocloroso', at: 'O H Cl', c: 0, orden: [1, 0, 2], trampa: true, forma: 'angular', ang: [103, 'H–O–Cl'], polar: true, hib: 'sp3' },

    // ---------- Dobles y triples ----------
    { id: 'o2', fam: 'dob', f: 'O<sub>2</sub>', n: 'el oxígeno', at: 'O O', forma: 'lineal', polar: false },
    { id: 'n2', fam: 'dob', f: 'N<sub>2</sub>', n: 'el nitrógeno', at: 'N N', forma: 'lineal', polar: false },
    { id: 'co', fam: 'dob', f: 'CO', n: 'el monóxido de carbono', at: 'C O', forma: 'lineal', polar: null,
      nota: 'El C y el O comparten un triple enlace y cada uno se queda con un par: cargas formales −1 en el C y +1 en el O.' },
    { id: 'co2', fam: 'dob', f: 'CO<sub>2</sub>', n: 'el dióxido de carbono', at: 'C O O', c: 0, forma: 'lineal', ang: [180, 'O–C–O'], polar: false, hib: 'sp' },
    { id: 'cs2', fam: 'dob', f: 'CS<sub>2</sub>', n: 'el disulfuro de carbono', at: 'C S S', c: 0, forma: 'lineal', ang: [180, 'S–C–S'], polar: false, hib: 'sp' },
    { id: 'hcn', fam: 'dob', f: 'HCN', n: 'el cianuro de hidrógeno', at: 'C H N', c: 0, orden: [1, 0, 2], trampa: true, forma: 'lineal', ang: [180, 'H–C–N'], polar: true, hib: 'sp' },
    { id: 'ch2o', fam: 'dob', f: 'CH<sub>2</sub>O', n: 'el metanal', at: 'C O H H', c: 0, a2: [-90, 150, 30], forma: 'trigonal', ang: [116.5, 'H–C–H'], polar: true, hib: 'sp2',
      angTxt: 'El doble enlace C=O tiene más electrones y empuja más que los enlaces sencillos: cierra el ángulo H–C–H hasta unos 116°.' },

    // ---------- Iones ----------
    { id: 'oh', fam: 'ion', f: 'OH<sup>−</sup>', n: 'el ion hidróxido', at: 'O H', q: -1, forma: 'lineal', polar: null },
    { id: 'cn', fam: 'ion', f: 'CN<sup>−</sup>', n: 'el ion cianuro', at: 'C N', q: -1, forma: 'lineal', polar: null },
    { id: 'clo', fam: 'ion', f: 'ClO<sup>−</sup>', n: 'el ion hipoclorito', at: 'Cl O', q: -1, forma: 'lineal', polar: null },
    { id: 'nh4', fam: 'ion', f: 'NH<sub>4</sub><sup>+</sup>', n: 'el ion amonio', at: 'N H H H H', c: 0, q: 1, forma: 'tetraedrica', ang: [109.5, 'H–N–H'], polar: null, hib: 'sp3', dativo: 3 },
    { id: 'h3o', fam: 'ion', f: 'H<sub>3</sub>O<sup>+</sup>', n: 'el ion oxonio', at: 'O H H H', c: 0, q: 1, forma: 'piramidal', polar: null, hib: 'sp3', dativo: 2 },
    { id: 'nh2', fam: 'ion', f: 'NH<sub>2</sub><sup>−</sup>', n: 'el ion amiduro', at: 'N H H', c: 0, q: -1, forma: 'angular', ang: [104, 'H–N–H'], polar: null, hib: 'sp3' },
    { id: 'bh4', fam: 'ion', f: 'BH<sub>4</sub><sup>−</sup>', n: 'el ion tetrahidruroborato', at: 'B H H H H', c: 0, q: -1, forma: 'tetraedrica', ang: [109.5, 'H–B–H'], polar: null, hib: 'sp3' },

    // ---------- Resonancia ----------
    { id: 'o3', fam: 'res', f: 'O<sub>3</sub>', n: 'el ozono', at: 'O O O', c: 0, a2: [150, 30], forma: 'angular', ang: [117, 'O–O–O'], polar: null, hib: 'sp2' },
    { id: 'so2', fam: 'res', f: 'SO<sub>2</sub>', n: 'el dióxido de azufre', at: 'S O O', c: 0, a2: [150, 30], ambas: true, forma: 'angular', ang: [119, 'O–S–O'], polar: true, hib: 'sp2' },
    { id: 'so3', fam: 'res', f: 'SO<sub>3</sub>', n: 'el trióxido de azufre', at: 'S O O O', c: 0, a2: [-90, 150, 30], ambas: true, forma: 'trigonal', ang: [120, 'O–S–O'], polar: false, hib: 'sp2' },
    { id: 'no2', fam: 'res', f: 'NO<sub>2</sub><sup>−</sup>', n: 'el ion nitrito', at: 'N O O', c: 0, q: -1, a2: [150, 30], forma: 'angular', ang: [115, 'O–N–O'], polar: null, hib: 'sp2' },
    { id: 'no3', fam: 'res', f: 'NO<sub>3</sub><sup>−</sup>', n: 'el ion nitrato', at: 'N O O O', c: 0, q: -1, a2: [-90, 150, 30], forma: 'trigonal', ang: [120, 'O–N–O'], polar: null, hib: 'sp2' },
    { id: 'co3', fam: 'res', f: 'CO<sub>3</sub><sup>2−</sup>', n: 'el ion carbonato', at: 'C O O O', c: 0, q: -2, a2: [-90, 150, 30], forma: 'trigonal', ang: [120, 'O–C–O'], polar: null, hib: 'sp2' },

    // ---------- Octeto incompleto ----------
    { id: 'bf3', fam: 'inc', f: 'BF<sub>3</sub>', n: 'el trifluoruro de boro', at: 'B F F F', c: 0, a2: [-90, 150, 30], forma: 'trigonal', ang: [120, 'F–B–F'], polar: false, hib: 'sp2' },
    { id: 'bcl3', fam: 'inc', f: 'BCl<sub>3</sub>', n: 'el tricloruro de boro', at: 'B Cl Cl Cl', c: 0, a2: [-90, 150, 30], forma: 'trigonal', ang: [120, 'Cl–B–Cl'], polar: false, hib: 'sp2' },
    { id: 'becl2', fam: 'inc', f: 'BeCl<sub>2</sub>', n: 'el dicloruro de berilio', at: 'Be Cl Cl', c: 0, forma: 'lineal', ang: [180, 'Cl–Be–Cl'], polar: false, hib: 'sp',
      nota: 'Así es en estado gaseoso; en el sólido las moléculas se unen en cadenas.' },

    // ---------- Octeto expandido ----------
    { id: 'pcl5', fam: 'exp', f: 'PCl<sub>5</sub>', n: 'el pentacloruro de fósforo', at: 'P Cl Cl Cl Cl Cl', c: 0, exp: true, forma: 'bipiramide', polar: false },
    { id: 'sf6', fam: 'exp', f: 'SF<sub>6</sub>', n: 'el hexafluoruro de azufre', at: 'S F F F F F F', c: 0, exp: true, forma: 'octaedrica', polar: false },
    { id: 'sf4', fam: 'exp', f: 'SF<sub>4</sub>', n: 'el tetrafluoruro de azufre', at: 'S F F F F', c: 0, exp: true, forma: 'balancin', polar: true },
    { id: 'clf3', fam: 'exp', f: 'ClF<sub>3</sub>', n: 'el trifluoruro de cloro', at: 'Cl F F F', c: 0, exp: true, forma: 'formaT', polar: true },
    { id: 'xef2', fam: 'exp', f: 'XeF<sub>2</sub>', n: 'el difluoruro de xenón', at: 'Xe F F', c: 0, exp: true, forma: 'lineal', polar: false },
    { id: 'xef4', fam: 'exp', f: 'XeF<sub>4</sub>', n: 'el tetrafluoruro de xenón', at: 'Xe F F F F', c: 0, exp: true, forma: 'planoC', polar: false },
    { id: 'brf5', fam: 'exp', f: 'BrF<sub>5</sub>', n: 'el pentafluoruro de bromo', at: 'Br F F F F F', c: 0, exp: true, a2: [210, 150, 90, 30, -30], forma: 'piramideC', polar: true },
    { id: 'i3', fam: 'exp', f: 'I<sub>3</sub><sup>−</sup>', n: 'el ion triyoduro', at: 'I I I', c: 0, q: -1, exp: true, forma: 'lineal', polar: null },
    { id: 'so4', fam: 'exp', f: 'SO<sub>4</sub><sup>2−</sup>', n: 'el ion sulfato', at: 'S O O O O', c: 0, q: -2, ambas: true, forma: 'tetraedrica', ang: [109.5, 'O–S–O'], polar: null, hib: 'sp3' },
    { id: 'po4', fam: 'exp', f: 'PO<sub>4</sub><sup>3−</sup>', n: 'el ion fosfato', at: 'P O O O O', c: 0, q: -3, ambas: true, forma: 'tetraedrica', ang: [109.5, 'O–P–O'], polar: null, hib: 'sp3' },
    { id: 'h2so4', fam: 'exp', f: 'H<sub>2</sub>SO<sub>4</sub>', n: 'el ácido sulfúrico', at: 'S O O O O H H', c: 0, ambas: true,
      pos: [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0], [-2, 0], [2, 0]], en: [[0, 1], [0, 2], [0, 3], [0, 4], [3, 5], [4, 6]],
      forma: 'tetraedrica', sobreTxt: 'el S', polar: null, hib: 'sp3' },

    // ---------- Dos átomos centrales ----------
    { id: 'c2h6', fam: 'dos', f: 'C<sub>2</sub>H<sub>6</sub>', n: 'el etano', at: 'C C H H H H H H', cs: [0, 1], sobre: 0, sobreTxt: 'cada C',
      pos: [[-.5, 0], [.5, 0], [-1.5, 0], [-.5, -1], [-.5, 1], [1.5, 0], [.5, -1], [.5, 1]], en: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [1, 6], [1, 7]],
      forma: 'tetraedrica', polar: false, hib: 'sp3' },
    { id: 'c2h4', fam: 'dos', f: 'C<sub>2</sub>H<sub>4</sub>', n: 'el eteno', at: 'C C H H H H', cs: [0, 1], sobre: 0, sobreTxt: 'cada C',
      pos: [[-.5, 0], [.5, 0], [-1.3, -.75], [-1.3, .75], [1.3, -.75], [1.3, .75]], en: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]],
      forma: 'trigonal', polar: false, hib: 'sp2' },
    { id: 'c2h2', fam: 'dos', f: 'C<sub>2</sub>H<sub>2</sub>', n: 'el etino', at: 'C C H H', cs: [0, 1], sobre: 0, sobreTxt: 'cada C',
      pos: [[-.5, 0], [.5, 0], [-1.5, 0], [1.5, 0]], en: [[0, 1], [0, 2], [1, 3]],
      forma: 'lineal', ang: [180, 'H–C–C'], polar: false, hib: 'sp' },
    { id: 'h2o2', fam: 'dos', f: 'H<sub>2</sub>O<sub>2</sub>', n: 'el peróxido de hidrógeno', at: 'O O H H', cs: [0, 1], sobre: 0, sobreTxt: 'cada O',
      pos: [[-.5, 0], [.5, 0], [-1.5, 0], [1.5, 0]], en: [[0, 1], [0, 2], [1, 3]],
      forma: 'angular', polar: true, hib: 'sp3' },
    { id: 'ch3oh', fam: 'dos', f: 'CH<sub>3</sub>OH', n: 'el metanol', at: 'C O H H H H', cs: [0, 1], sobre: 1, sobreTxt: 'el O',
      pos: [[-.5, 0], [.5, 0], [-1.5, 0], [-.5, -1], [-.5, 1], [1.5, 0]], en: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5]],
      forma: 'angular', polar: true, hib: 'sp3' },
    { id: 'n2h4', fam: 'dos', f: 'N<sub>2</sub>H<sub>4</sub>', n: 'la hidracina', at: 'N N H H H H', cs: [0, 1], sobre: 0, sobreTxt: 'cada N',
      pos: [[-.5, 0], [.5, 0], [-1.5, 0], [-.5, 1], [1.5, 0], [.5, 1]], en: [[0, 1], [0, 2], [0, 3], [1, 4], [1, 5]],
      forma: 'piramidal', polar: true, hib: 'sp3' }
  ];

  var FAMILIAS = [
    { id: 'sen', n: 'Octeto con enlaces sencillos', on: 1 },
    { id: 'dob', n: 'Dobles y triples', on: 1 },
    { id: 'ion', n: 'Iones', on: 1 },
    { id: 'res', n: 'Resonancia' },
    { id: 'inc', n: 'Octeto incompleto' },
    { id: 'exp', n: 'Octeto expandido' },
    { id: 'dos', n: 'Dos átomos centrales' }
  ];

  // Las once formas de la RPECV, en el orden de la estantería
  var FORMAS = [
    { id: 'lineal', n: 'Lineal' },
    { id: 'angular', n: 'Angular' },
    { id: 'trigonal', n: 'Trigonal plana', c: 'Trigonal' },
    { id: 'piramidal', n: 'Piramidal trigonal', c: 'Piramidal' },
    { id: 'tetraedrica', n: 'Tetraédrica', c: 'Tetraé&shy;drica' },
    { id: 'bipiramide', n: 'Bipirámide trigonal', c: 'Bipirá&shy;mide' },
    { id: 'balancin', n: 'Balancín' },
    { id: 'formaT', n: 'Forma de T', c: 'En T' },
    { id: 'octaedrica', n: 'Octaédrica', c: 'Octaé&shy;drica' },
    { id: 'piramideC', n: 'Pirámide cuadrada', c: 'Pirámide cuadr.' },
    { id: 'planoC', n: 'Plano cuadrada', c: 'Plano cuadr.' }
  ];

  window.MOLS = L;
  window.FAMILIAS = FAMILIAS;
  window.FORMAS = FORMAS;
})();
