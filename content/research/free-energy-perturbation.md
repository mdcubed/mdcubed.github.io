---
title: Free energy perturbation
order: 4
summary: Developing Q-FEP, open-source software for binding free energies on standard CPU clusters.
sim: fep
sim_hint: "Schematic of the overlapping simulation windows that connect two states."
figure: qfep-gui.webp
figure_frame: true
figure_alt: Q-FEP browser interface showing a ligand perturbation network map and ΔΔG correlation plots
figure_caption: "Q-FEP browser interface with the TYK2 benchmark."
---

Free energy perturbation calculates how a change to a ligand or protein shifts binding. **Q-FEP** covers relative binding free energies (QligFEP), point mutations (QresFEP), and absolute binding free energies (Q-ABFE), with a browser GUI. It simulates only the binding site and a sphere of water, so each λ window runs on a single CPU core.

Next, we are combining Q-FEP with τ-RAMD simulations to study how long ligands stay bound as well as how strongly.

[Q-FEP documentation](https://mdcubed.github.io/Q/) · [GitHub](https://github.com/mdcubed/Q)
