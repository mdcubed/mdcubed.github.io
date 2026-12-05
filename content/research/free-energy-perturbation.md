---
title: Free energy perturbation
order: 4
summary: Making binding free energy calculations accessible, efficient and accurate. We develop Q-FEP, an open-source suite for relative and absolute binding free energies and protein mutation scans that runs on standard CPU clusters.
---

Free energy perturbation (FEP) calculates how a change to a molecule, such as a new substituent on a ligand or a mutation in the protein, shifts binding or stability. The system is transformed alchemically, in small λ steps, from one state into the other, and the free energy difference is collected along the way.

We develop **Q-FEP**, the University of Copenhagen version of the Q engine and its published, benchmarked protocols. QligFEP computes relative binding free energies (ΔΔG) across ligand series, QresFEP the effect of point mutations on folding stability or ligand binding, and Q-ABFE absolute binding free energies. Only the binding site and a sphere of water are simulated, so each λ window runs on a single CPU core. A browser-based GUI sets up runs and shows the results, and every step can be reproduced from the command line.

These calculations connect our mechanistic work to prediction: they test binding hypotheses from simulations, rank compounds before synthesis, and estimate how receptor variants change ligand binding.

[Q-FEP documentation and tutorials](https://mdcubed.github.io/Q/) · [Code on GitHub](https://github.com/mdcubed/Q)
