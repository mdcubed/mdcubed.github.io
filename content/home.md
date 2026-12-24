---
eyebrow: MD³ Group — Computational Pharmacology
title: Mechanistic Drug Design and Discovery
lead: We use molecular dynamics simulations, free-energy calculations, and machine learning to understand receptor pharmacology and guide drug design.
image: receptor.webp
image_alt: Molecular rendering of a receptor with its transmembrane helices, a bound ligand, and highlighted residues

# The movie in the top section. It replaces `image` when its files exist
# (assets/pocket/, made by scripts/render_pocket_movie.py).
movie:
  name: pocket
  title: Anhalidine in the 5-HT<sub>7</sub> receptor
  caption: "Molecular dynamics, 1.6–2.0 µs. Dashes: salt bridge, hydrogen bond and π-stacking. Related work: [Chan et al., *ACS Chem. Neurosci.* 2025](https://doi.org/10.1021/acschemneuro.4c00667)."
  alt: Molecular dynamics movie of the ligand anhalidine moving in the binding pocket of the serotonin 5-HT7 receptor, held by a salt bridge to aspartate 162.

about_label: The group
themes_title: Research themes
tools:
  - name: Q-FEP
    visual_light: qfep-light.svg
    visual_dark: qfep-dark.svg
    visual_alt: Q-FEP logo showing overlapping free-energy perturbation windows
    tagline: Free-energy perturbation suite
    summary: Relative and absolute binding free energies, protein mutation scans, and a browser GUI designed for standard CPU clusters.
    url: https://mdcubed.github.io/Q/
    link_label: Q-FEP website
  - name: PSW-Designer
    visual_light: psw-light.svg
    visual_dark: psw-dark.svg
    visual_alt: Skeletal structure of trans-azobenzene
    tagline: Photopharmacology workflow
    summary: Open-source KNIME workflow for mining ChEMBL ligands, enumerating photoswitchable analogues, and prioritizing candidates by docking.
    url: https://hub.knime.com/icarosimon/spaces/PSW-Designer/latest/
    link_label: KNIME Hub
  - name: BBB Score Calculator
    visual: propranolol.webp
    visual_alt: Ball-and-stick 3D render of propranolol
    tagline: CNS-MPO & BBB scoring
    summary: Browser-based calculator for BBB and CNS-MPO scores, with per-property breakdowns for individual compounds or uploaded lists.
    url: https://github.com/mdcubed/cns_score_calculator
people_title: People
publications_title: Recent publications

contact_title: Collaborations and student projects
contact_text: We welcome master’s students looking for a computational or hybrid research project, as well as collaborations with academic groups and industry partners.
contact_button: Get in touch
---

Static structures rarely explain why closely related ligands produce different cellular responses. We combine **molecular dynamics**, **free-energy calculations**, and **interpretable machine learning** to study how receptor conformational ensembles govern selectivity, signaling bias, and allosteric modulation, and we release our methods as open-source software.
