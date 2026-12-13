## Overview

The **Solar System** is the gravitationally bound system comprising the Sun and the objects that orbit it, either directly or indirectly. Formed approximately $4.568 \text{ billion years}$ ago from the gravitational collapse of a giant interstellar molecular cloud, it consists of a central star (the Sun), eight major planets, dwarf planets, dozens of moons, and billions of Small Solar System Bodies (asteroids, comets, meteoroids, and trans-Neptunian objects).

Understanding the Solar System requires applying key principles of gravitational physics, orbital mechanics (Keplerian motion, orbital elements, perturbations), thermodynamics, planetary geology, and computational physics (N-body simulations).

**Key idea:** The structure, dynamics, and evolution of the Solar System are governed by the gravitational dominance of the Sun ($99.86\%$ of total system mass), where orbital motions follow conservation of angular momentum and energy, giving rise to a co-planar, disk-like planetary arrangement.

---

## Definitions and Key Terms

- **Astronomical Unit ($\text{AU}$):** The mean distance from the Earth to the Sun, defined exactly as $1\text{ AU} = 149,597,870,700 \text{ m} \approx 1.496 \times 10^{11} \text{ m}$.
- **Standard Gravitational Parameter ($\mu$):** The product of the gravitational constant $G$ and the mass $M$ of a celestial body ($\mu = GM$). For the Sun, $\mu_\odot = GM_\odot \approx 1.3271244 \times 10^{20} \text{ m}^3\text{s}^{-2}$.
- **IAU 2006 Planet Definition:** A celestial body that:
  1. Is in orbit around the Sun.
  2. Has sufficient mass for its self-gravity to overcome rigid body forces so that it assumes a **hydrostatic equilibrium** (nearly round) shape.
  3. Has **cleared the neighbourhood** around its orbit (it is gravitationally dominant in its orbital zone).
- **Dwarf Planet:** Fulfills conditions (1) and (2) of the planet definition, but has *not* cleared its orbital neighbourhood and is not a satellite (e.g., Pluto, Eris, Ceres, Haumea, Makemake).
- **Keplerian Orbital Elements ($a, e, i, \Omega, \omega, \nu$):** Six parameters defining a unique Keplerian orbit:
  - $a$: Semi-major axis (orbit size).
  - $e$: Eccentricity (orbit shape, $0 \le e < 1$ for bound elliptical orbits).
  - $i$: Inclination (tilt relative to the ecliptic plane).
  - $\Omega$: Longitude of the ascending node (orientation of node line).
  - $\omega$: Argument of periapsis (orientation of ellipse in its plane).
  - $\nu$ (or $M$): True anomaly (or Mean anomaly, specifying object position at epoch $t$).
- **Ecliptic Plane:** The geometric plane of Earth's orbit around the Sun; most major solar system bodies orbit within a few degrees of this plane.
- **Hill Sphere Radius ($r_H$):** The region around a body where its gravitational attraction dominates over a more massive secondary body:
  $$r_H \approx a (1 - e) \sqrt[3]{\frac{m}{3M_\odot}}$$
- **Roche Limit ($d_R$):** The distance within which a celestial body held together only by gravitational forces will be torn apart by tidal forces from a second body. For a rigid satellite:
  $$d_R \approx 1.26 \, R_M \left( \frac{\rho_M}{\rho_m} \right)^{1/3}$$

---

## How It Works

### 1. Solar System Formation (Nebular Hypothesis)
1. **Gravitational Collapse:** A dense core inside a molecular cloud collapsed under self-gravity, forming the proto-Sun at the center.
2. **Conservation of Angular Momentum:** As the cloud collapsed, its initial rotation speed increased, causing the cloud to flatten into a circumstellar **protoplanetary disk**.
3. **Condensation & Accretion:** Temperature gradients across the disk led to a division line known as the **Frost Line** ($\sim 2.7\text{--}3.0 \text{ AU}$):
  - *Inside Frost Line:* Only metals and silicates condensed (high density, rocky terrestrial planets).
  - *Outside Frost Line:* Water, ammonia, and methane froze into volatile ice solids, enabling rapid growth into giant planet cores that captured massive hydrogen-helium envelopes (Jovian planets).
4. **Planetesimal Growth:** Dust grains collided and stuck together to form planetesimals ($1\text{--}100\text{ km}$), which accreted into protoplanets via gravitational focusing.

```
Protostellar Cloud Collapse ──> Flattened Protoplanetary Disk ──> Planetoid Accretion ──> Modern Solar System
```

### 2. Planetary Classification and Architecture

The Solar System is structured into distinct radial concentric zones:

| Zone | Radial Distance | Composition / Types | Dominant Bodies |
| :--- | :--- | :--- | :--- |
| **Inner Solar System** | $0.39 - 1.52 \text{ AU}$ | Terrestrial / Silicate-Metal | Mercury, Venus, Earth, Mars |
| **Main Asteroid Belt** | $2.1 - 3.3 \text{ AU}$ | Carbonaceous, Silicate, Metallic debris | Ceres, Vesta, Pallas, Hygiea |
| **Outer Solar System** | $5.2 - 30.1 \text{ AU}$ | Gas Giants & Ice Giants | Jupiter, Saturn, Uranus, Neptune |
| **Kuiper Belt (TNOs)** | $30 - 50 \text{ AU}$ | Volatile Ices ($\text{H}_2\text{O}, \text{CH}_4, \text{NH}_3$) | Pluto, Haumea, Makemake, Eris |
| **Scattered Disc** | $30 - 100+ \text{ AU}$ | Extreme eccentric icy bodies | Eris (perihelion near Kuiper Belt) |
| **Oort Cloud** | $2,000 - 100,000 \text{ AU}$ | Spherical cloud of icy planetesimals | Source of long-period comets |

```mermaid
graph LR
    Sun["Sun (0 AU)"] --> Terrestrial["Terrestrial Zone (0.4 - 1.5 AU)"]
    Terrestrial --> Belt["Asteroid Belt (2.1 - 3.3 AU)"]
    Belt --> Jovian["Jovian Zone (5.2 - 30 AU)"]
    Jovian --> Kuiper["Kuiper Belt (30 - 50 AU)"]
    Kuiper --> Oort["Oort Cloud (2000 - 100000 AU)"]

    style Sun fill:#fef08a,stroke:#eab308,color:#1f2937
    style Terrestrial fill:#fed7aa,stroke:#f97316,color:#1f2937
    style Belt fill:#e2e8f0,stroke:#64748b,color:#1f2937
    style Jovian fill:#bfdbfe,stroke:#3b82f6,color:#1f2937
    style Kuiper fill:#ddd6fe,stroke:#8b5cf6,color:#1f2937
    style Oort fill:#fbcfe8,stroke:#ec4899,color:#1f2937
```
*Figure 1: Radial zones of the Solar System from the Sun outward.*

### 3. Governing Physical Laws

#### A. Newton's Universal Law of Gravitation
$$\vec{F}_{12} = -G \frac{m_1 m_2}{r^2} \hat{r}_{12}$$

#### B. The Vis-Viva Equation (Orbital Velocity Equation)
Derived from conservation of mechanical energy for an orbital body of mass $m \ll M_\odot$:
$$v^2 = \mu \left( \frac{2}{r} - \frac{1}{a} \right)$$
- Perihelion distance: $r_p = a(1 - e)$
- Aphelion distance: $r_a = a(1 + e)$
- Perihelion velocity: $v_p = \sqrt{\frac{\mu}{a} \frac{1+e}{1-e}}$
- Aphelion velocity: $v_a = \sqrt{\frac{\mu}{a} \frac{1-e}{1+e}}$

#### C. Kepler's Laws of Planetary Motion
1. **First Law:** Planetary orbits are ellipses with the Sun at one focus.
2. **Second Law:** A radius vector joining a planet to the Sun sweeps out equal areas in equal times ($\frac{dA}{dt} = \frac{h}{2} = \text{constant}$).
3. **Third Law:** The square of the orbital period $T$ is proportional to the cube of the semi-major axis $a$:
   $$T^2 = \frac{4\pi^2}{G(M_\odot + m)} a^3 \approx \frac{4\pi^2}{\mu_\odot} a^3$$

---

## Worked Example

### Problem: Hohmann Transfer Orbit from Earth to Mars & Planetary Dynamics Calculation

An interplanetary probe is sent from Earth to Mars using a **Hohmann Transfer Orbit** (an elliptical orbit tangent to both Earth's and Mars's circularized orbits). Assume:
- Mass of the Sun $M_\odot = 1.989 \times 10^{30} \text{ kg}$ ($\mu_\odot = 1.327 \times 10^{20} \text{ m}^3/\text{s}^2$)
- Earth's orbit radius $r_1 = 1.000 \text{ AU} = 1.496 \times 10^{11} \text{ m}$
- Mars's orbit radius $r_2 = 1.524 \text{ AU} = 2.280 \times 10^{11} \text{ m}$

**Compute:**
1. The semi-major axis $a_{trans}$ and period $T_{trans}$ (in days) of the transfer orbit.
2. The heliocentric departure velocity $v_{dep}$ at Earth orbit and arrival velocity $v_{arr}$ at Mars orbit.
3. The required velocity increments $\Delta v_1$ (at Earth) and $\Delta v_2$ (at Mars) relative to the planetary circular orbital speeds.

---

### Step-by-Step Solution

#### Step 1: Calculate the semi-major axis $a_{trans}$ of the transfer ellipse
$$\begin{aligned}
a_{trans} &= \frac{r_1 + r_2}{2} \\
&= \frac{1.496 \times 10^{11} \text{ m} + 2.280 \times 10^{11} \text{ m}}{2} \\
&= \frac{3.776 \times 10^{11}}{2} = 1.888 \times 10^{11} \text{ m} = 1.262 \text{ AU}
\end{aligned}$$

#### Step 2: Calculate the transfer orbit time (half of full orbital period)
Using Kepler's 3rd Law ($T^2 = \frac{4\pi^2}{\mu_\odot} a_{trans}^3$):
$$\begin{aligned}
T_{period} &= 2\pi \sqrt{\frac{a_{trans}^3}{\mu_\odot}} \\
a_{trans}^3 &= (1.888 \times 10^{11})^3 = 6.7297 \times 10^{33} \text{ m}^3 \\
T_{period} &= 2\pi \sqrt{\frac{6.7297 \times 10^{33}}{1.327 \times 10^{20}}} = 2\pi \sqrt{5.0713 \times 10^{13}} \\
&= 2\pi \times (7.1213 \times 10^6) = 4.4744 \times 10^7 \text{ seconds}
\end{aligned}$$

The transfer time $t_{transfer} = \frac{T_{period}}{2}$:
$$t_{transfer} = \frac{4.4744 \times 10^7}{2} = 2.2372 \times 10^7 \text{ s}$$

Converting to days ($1 \text{ day} = 86400 \text{ s}$):
$$t_{transfer} = \frac{2.2372 \times 10^7}{86400} \approx \mathbf{258.9 \text{ days}}$$

#### Step 3: Calculate Circular Velocities of Earth ($v_{E}$) and Mars ($v_{M}$)
$$\begin{aligned}
v_{E} &= \sqrt{\frac{\mu_\odot}{r_1}} = \sqrt{\frac{1.327 \times 10^{20}}{1.496 \times 10^{11}}} = \sqrt{8.8703 \times 10^8} \approx \mathbf{29,783 \text{ m/s} = 29.78 \text{ km/s}} \\
v_{M} &= \sqrt{\frac{\mu_\odot}{r_2}} = \sqrt{\frac{1.327 \times 10^{20}}{2.280 \times 10^{11}}} = \sqrt{5.8202 \times 10^8} \approx \mathbf{24,125 \text{ m/s} = 24.13 \text{ km/s}}
\end{aligned}$$

#### Step 4: Calculate Transfer Velocities at Perihelion ($v_{dep}$) and Aphelion ($v_{arr}$)
Using the vis-viva equation $v^2 = \mu_\odot \left( \frac{2}{r} - \frac{1}{a_{trans}} \right)$:

1. **Departure velocity at Earth's distance ($r = r_1$):**
$$\begin{aligned}
v_{dep}^2 &= 1.327 \times 10^{20} \left( \frac{2}{1.496 \times 10^{11}} - \frac{1}{1.888 \times 10^{11}} \right) \\
&= 1.327 \times 10^{20} \left( 1.3369 \times 10^{-11} - 0.5297 \times 10^{-11} \right) \\
&= 1.327 \times 10^{20} \times (0.8072 \times 10^{-11}) = 1.0711 \times 10^9 \text{ m}^2/\text{s}^2 \\
v_{dep} &= \sqrt{1.0711 \times 10^9} \approx \mathbf{32,728 \text{ m/s} = 32.73 \text{ km/s}}
\end{aligned}$$

2. **Arrival velocity at Mars's distance ($r = r_2$):**
$$\begin{aligned}
v_{arr}^2 &= 1.327 \times 10^{20} \left( \frac{2}{2.280 \times 10^{11}} - \frac{1}{1.888 \times 10^{11}} \right) \\
&= 1.327 \times 10^{20} \left( 0.8772 \times 10^{-11} - 0.5297 \times 10^{-11} \right) \\
&= 1.327 \times 10^{20} \times (0.3475 \times 10^{-11}) = 4.6113 \times 10^8 \text{ m}^2/\text{s}^2 \\
v_{arr} &= \sqrt{4.6113 \times 10^8} \approx \mathbf{21,474 \text{ m/s} = 21.47 \text{ km/s}}
\end{aligned}$$

#### Step 5: Compute Required Impulsive Velocity Changes ($\Delta v_1, \Delta v_2$)
$$\begin{aligned}
\Delta v_1 &= v_{dep} - v_E = 32,728 - 29,783 = \mathbf{2,945 \text{ m/s} = 2.95 \text{ km/s}} \\
\Delta v_2 &= v_M - v_{arr} = 24,125 - 21,474 = \mathbf{2,651 \text{ m/s} = 2.65 \text{ km/s}} \\
\Delta v_{total} &= \Delta v_1 + \Delta v_2 = 2.95 + 2.65 = \mathbf{5.60 \text{ km/s}}
\end{aligned}$$

---

## Algorithm / Pseudocode and Code

Computational solar system dynamics uses numerical integration of N-body gravitational equations. Below is a C++ algorithm that uses the **Velocity Verlet Integration Scheme** (a symplectic integrator preserving energy balance over long integration time steps) to simulate planetary orbital paths around the Sun and verify Kepler's Third Law.

### Symplectic Velocity-Verlet Integration Pseudocode
```text
Initialize positions r_i and velocities v_i for N bodies
Calculate initial accelerations a_i based on Newton's Law of Gravitation:
    a_i = G * sum_{j != i} [ m_j * (r_j - r_i) / |r_j - r_i|^3 ]

For each time step dt:
    1. Update positions: r_i(t + dt) = r_i(t) + v_i(t)*dt + 0.5 * a_i(t) * dt^2
    2. Compute new accelerations a_i(t + dt) using updated positions r_i(t + dt)
    3. Update velocities: v_i(t + dt) = v_i(t) + 0.5 * (a_i(t) + a_i(t + dt)) * dt
```

### Complete C++ Implementation

```cpp
#include <iostream>
#include <vector>
#include <cmath>
#include <iomanip>
#include <string>

// Gravitational constant G in AU^3 / (Solar_Mass * Year^2)
// In these units, G * M_sun = 4 * pi^2 approx 39.4784176
constexpr double G_CONST = 39.47841760435743; 

struct CelestialBody {
    std::string name;
    double mass; // in Solar masses
    double x, y; // Position in AU
    double vx, vy; // Velocity in AU/Year
    double ax, ay; // Acceleration in AU/Year^2
};

void computeAccelerations(std::vector<CelestialBody>& bodies) {
    size_t n = bodies.size();
    // Reset accelerations
    for (auto& body : bodies) {
        body.ax = 0.0;
        body.ay = 0.0;
    }

    // Pairwise gravity calculation
    for (size_t i = 0; i < n; ++i) {
        for (size_t j = i + 1; j < n; ++j) {
            double dx = bodies[j].x - bodies[i].x;
            double dy = bodies[j].y - bodies[i].y;
            double distSqr = dx * dx + dy * dy + 1e-12; // Softening parameter
            double dist = std::sqrt(distSqr);
            double forceMag = G_CONST * bodies[i].mass * bodies[j].mass / (distSqr * dist);

            bodies[i].ax += forceMag * dx / bodies[i].mass;
            bodies[i].ay += forceMag * dy / bodies[i].mass;

            bodies[j].ax -= forceMag * dx / bodies[j].mass;
            bodies[j].ay -= forceMag * dy / bodies[j].mass;
        }
    }
}

void verletIntegrate(std::vector<CelestialBody>& bodies, double dt) {
    // Step 1: Update positions
    for (auto& body : bodies) {
        body.x += body.vx * dt + 0.5 * body.ax * dt * dt;
        body.y += body.vy * dt + 0.5 * body.ay * dt * dt;
    }

    // Save current accelerations
    std::vector<std::pair<double, double>> old_acc(bodies.size());
    for (size_t i = 0; i < bodies.size(); ++i) {
        old_acc[i] = {bodies[i].ax, bodies[i].ay};
    }

    // Step 2: Compute new accelerations based on updated positions
    computeAccelerations(bodies);

    // Step 3: Update velocities
    for (size_t i = 0; i < bodies.size(); ++i) {
        bodies[i].vx += 0.5 * (old_acc[i].first + bodies[i].ax) * dt;
        bodies[i].vy += 0.5 * (old_acc[i].second + bodies[i].ay) * dt;
    }
}

int main() {
    // Initialize Inner Solar System bodies (Sun, Mercury, Earth, Mars)
    // Units: Mass in M_sun, Distance in AU, Velocity in AU/Year
    std::vector<CelestialBody> solarSystem = {
        {"Sun",     1.0,         0.0,    0.0,   0.0,    0.0,   0.0, 0.0},
        {"Mercury", 1.66e-7,     0.387,  0.0,   0.0,    10.07, 0.0, 0.0},
        {"Earth",   3.00e-6,     1.000,  0.0,   0.0,    6.283, 0.0, 0.0},
        {"Mars",    3.23e-7,     1.524,  0.0,   0.0,    5.087, 0.0, 0.0}
    };

    computeAccelerations(solarSystem);

    double dt = 0.001; // Time step: ~0.365 days
    double totalTime = 1.0; // Simulate 1 year
    int steps = static_cast<int>(totalTime / dt);

    std::cout << std::fixed << std::setprecision(4);
    std::cout << "--- Solar System Orbital Simulation (Velocity Verlet) ---\n";
    std::cout << "Initial Conditions:\n";
    for (const auto& b : solarSystem) {
        std::cout << "Body: " << std::setw(8) << b.name 
                  << " | Pos: (" << std::setw(6) << b.x << ", " << std::setw(6) << b.y << ") AU"
                  << " | Vel: (" << std::setw(6) << b.vx << ", " << std::setw(6) << b.vy << ") AU/yr\n";
    }

    // Run simulation loop
    for (int step = 0; step < steps; ++step) {
        verletIntegrate(solarSystem, dt);
    }

    std::cout << "\nState after t = " << totalTime << " Year:\n";
    for (const auto& b : solarSystem) {
        double distFromSun = std::sqrt(b.x * b.x + b.y * b.y);
        std::cout << "Body: " << std::setw(8) << b.name 
                  << " | Pos: (" << std::setw(6) << b.x << ", " << std::setw(6) << b.y << ") AU"
                  << " | Distance: " << std::setw(6) << distFromSun << " AU\n";
    }

    return 0;
}
```

---

## Complexity / Analysis

### Computational Physics Complexity (N-Body Orbital Integrators)

| Simulation Algorithm | Time Complexity per Step | Space Complexity | Symplectic Energy Preservation | Typical Application |
| :--- | :--- | :--- | :--- | :--- |
| **Direct N-Body (Verlet / RK4)** | $\mathcal{O}(N^2)$ | $\mathcal{O}(N)$ | High (Verlet) / Low (RK4) | Small $N$ planetary system simulations ($N < 10^3$) |
| **Barnes-Hut Octree** | $\mathcal{O}(N \log N)$ | $\mathcal{O}(N)$ | Approximate | Star clusters and solar system accretion rings |
| **Fast Multipole Method (FMM)** | $\mathcal{O}(N)$ | $\mathcal{O}(N)$ | Approximate | Large galactic/stellar cluster interactions |

### Orbital Stability & Dynamics Analysis
- **Lyapunov Time of the Solar System:** $\sim 5 \text{ million years}$. While planetary orbits are stable over billions of years, chaotic divergence prevents long-term precise position predictions beyond this timescale.
- **Resonances:** Mean-motion orbital resonances (e.g., Jupiter-Asteroid Kirkwood gaps at $3:1, 5:2, 2:1$, and Neptune-Pluto $3:2$ resonance) dictate long-term dynamical structure.

---

## Diagram

### Architectural Hierarchy of the Solar System

```mermaid
graph TD
    Sun["Sun (G2V Main Sequence Star)"] --> Interplanetary["Interplanetary Medium & Solar Wind"]
    Sun --> SystemBodies["Gravitationally Bound Bodies"]

    SystemBodies --> Planets["8 Major Planets"]
    SystemBodies --> DwarfPlanets["Dwarf Planets (Pluto, Ceres, Eris, etc.)"]
    SystemBodies --> SmallBodies["Small Solar System Bodies (SSSB)"]

    Planets --> InnerPlanets["Terrestrial Planets<br/>(Mercury, Venus, Earth, Mars)"]
    Planets --> OuterPlanets["Jovian Planets"]

    OuterPlanets --> GasGiants["Gas Giants<br/>(Jupiter, Saturn)"]
    OuterPlanets --> IceGiants["Ice Giants<br/>(Uranus, Neptune)"]

    SmallBodies --> Asteroids["Asteroid Belt & Trojans"]
    SmallBodies --> TransNeptune["Trans-Neptunian Objects (TNOs)<br/>(Kuiper Belt & Scattered Disc)"]
    SmallBodies --> Comets["Comets (Oort Cloud & Kuiper Belt)"]

    style Sun fill:#fef08a,stroke:#ca8a04,color:#1f2937
    style Planets fill:#bfdbfe,stroke:#2563eb,color:#1f2937
    style DwarfPlanets fill:#e9d5ff,stroke:#9333ea,color:#1f2937
    style SmallBodies fill:#fed7aa,stroke:#ea580c,color:#1f2937
```
*Figure 2: Complete taxonomy and hierarchy of celestial objects within the Solar System.*

---

## Comparison

### Terrestrial Planets vs. Jovian Planets

| Characteristic | Terrestrial Planets (Mercury, Venus, Earth, Mars) | Jovian Planets (Jupiter, Saturn, Uranus, Neptune) |
| :--- | :--- | :--- |
| **Location** | Inner Solar System ($< 1.6 \text{ AU}$) | Outer Solar System ($> 5.0 \text{ AU}$) |
| **Primary Composition** | Heavy elements, silicate rocks, iron-nickel metallic core | Light elements ($\text{H}, \text{He}$), water, ammonia, methane ices |
| **Mean Density** | High ($3.9 - 5.5 \text{ g/cm}^3$) | Low ($0.7 - 1.6 \text{ g/cm}^3$) |
| **Mass & Radius** | Small mass ($M \le 1.0 M_\oplus$), small radii | Large mass ($14.5 \le M \le 318 M_\oplus$), large radii |
| **Rotation Rate** | Slow ($24 \text{ hours}$ to $243 \text{ days}$) | Rapid ($10 \text{ to } 17 \text{ hours}$) |
| **Magnetic Field** | Weak to Moderate (Earth highest) | Powerful global intrinsic magnetospheres |
| **Ring Systems** | None | Extensive ring systems present in all four |
| **Moons / Satellites** | Few (0 for Mercury/Venus, 1 for Earth, 2 for Mars) | Extensive systems (dozens of moons each) |

---

## Common Mistakes and Exam Tips

- **Confusing Kepler's 3rd Law Units:** If $a$ is in Astronomical Units ($\text{AU}$) and $T$ is in Earth years ($\text{yr}$), then $T^2 = a^3$. When using SI units ($m, s, kg$), you **must** use $T^2 = \frac{4\pi^2}{GM_\odot} a^3$.
- **Planet vs. Dwarf Planet Distinction:** Remember that Pluto failed criterion (3) of the 2006 IAU definition—it has not cleared its orbital neighbourhood (its orbit is dominated by Neptune's dynamics and shared with other Kuiper Belt objects).
- **Frost Line Mechanics:** Terrestrial planets are not rocky because they "attracted rocks," but because volatiles could not condense at the high temperatures present near the Sun inside the frost line ($\sim 3 \text{ AU}$).
- **Roche Limit vs. Hill Sphere:** The **Hill sphere** defines the spatial extent over which a body's gravity dominates orbital motion relative to the Sun. The **Roche limit** defines how close a moon can orbit before tidal forces tear it apart.

---

## Exam Questions

### Question 1 (2 Marks - Short Answer)
**State the 2006 IAU definition of a planet.**

**Answer:**
According to the IAU 2006 resolution, a planet is a celestial body that:
1. Is in orbit around the Sun.
2. Has sufficient mass for its self-gravity to overcome rigid body forces so that it assumes hydrostatic equilibrium (a nearly round shape).
3. Has cleared the neighbourhood around its orbit.

---

### Question 2 (4 Marks - Short Conceptual)
**Explain why Jovian planets accrued much larger masses than Terrestrial planets during solar system formation.**

**Answer:**
1. **Location Relative to Frost Line:** Jovian planets formed beyond the frost line ($\sim 3\text{ AU}$), where temperatures dropped below $\sim 150\text{ K}$, allowing hydrogen compounds ($\text{H}_2\text{O}, \text{CH}_4, \text{NH}_3$) to freeze into solid ices.
2. **Abundance of Ices:** Ice-forming elements were far more abundant in the solar nebula than metals and silicates (rock).
3. **Runaway Gas Accretion:** The solid protoplanetary cores outside the frost line rapidly grew to $\sim 10\text{--}15 \text{ Earth masses}$, reaching a critical threshold that allowed them to gravitationally capture and retain massive amounts of ambient Hydrogen ($\text{H}_2$) and Helium ($\text{He}$) gas directly from the nebula before it dispersed.

---

### Question 3 (10 Marks - Numerical & Analytical Problem)
**A satellite is in a circular heliocentric orbit at $a = 4.0 \text{ AU}$ (within the Asteroid Belt).**
1. Compute its orbital period $T$ in Earth years.
2. Compute its circular velocity $v_{circ}$ in $\text{km/s}$.
3. Calculate the escape velocity $v_{esc}$ required to completely leave the Solar System from this distance.

**Given Data:**
- $1 \text{ AU} = 1.496 \times 10^{11} \text{ m}$
- $\mu_\odot = GM_\odot = 1.327 \times 10^{20} \text{ m}^3/\text{s}^2$
- $1 \text{ year} = 3.156 \times 10^7 \text{ s}$

#### Model Solution:

**Part 1: Orbital Period $T$**
Using Kepler's Third Law in AU-Year system:
$$T = a^{3/2} = (4.0)^{3/2} = \sqrt{64} = \mathbf{8.0 \text{ Earth Years}}$$

*Verification using SI units:*
$$\begin{aligned}
r &= 4.0 \times 1.496 \times 10^{11} \text{ m} = 5.984 \times 10^{11} \text{ m} \\
T &= \sqrt{\frac{4\pi^2 r^3}{\mu_\odot}} = \sqrt{\frac{39.4784 \times (5.984 \times 10^{11})^3}{1.327 \times 10^{20}}} \\
&= \sqrt{\frac{39.4784 \times 2.1428 \times 10^{35}}{1.327 \times 10^{20}}} = \sqrt{6.3748 \times 10^{16}} = 2.5248 \times 10^8 \text{ s} \\
T_{years} &= \frac{2.5248 \times 10^8}{3.156 \times 10^7} = \mathbf{8.00 \text{ years}}
\end{aligned}$$

**Part 2: Circular Orbital Velocity $v_{circ}$**
$$v_{circ} = \sqrt{\frac{\mu_\odot}{r}} = \sqrt{\frac{1.327 \times 10^{20}}{5.984 \times 10^{11}}} = \sqrt{2.2176 \times 10^8} = 14,891 \text{ m/s} = \mathbf{14.89 \text{ km/s}}$$

**Part 3: Solar Escape Velocity $v_{esc}$**
The solar escape velocity at distance $r$ is:
$$v_{esc} = \sqrt{\frac{2\mu_\odot}{r}} = \sqrt{2} \cdot v_{circ} = 1.4142 \times 14.891 \text{ km/s} = \mathbf{21.06 \text{ km/s}}$$

---

## Summary

- The **Solar System** formed $4.568 \text{ billion years}$ ago from a collapsing protoplanetary disk dominated by the Sun's mass ($99.86\%$).
- The system is structured into **Terrestrial planets** (inner, high density, rocky), the **Asteroid Belt**, **Jovian planets** (outer, low density, gas/ice giants), the **Kuiper Belt**, **Scattered Disc**, and **Oort Cloud**.
- Planetary motions are governed by **Kepler's Laws** and **Newtonian gravity**, expressed analytically via the **vis-viva equation** ($v^2 = \mu(2/r - 1/a)$).
- **Interplanetary transfer orbits** (such as Hohmann transfers) minimize energy requirements ($\Delta v$) by utilizing elliptical orbits tangent to target circular orbits.
- **N-body computational modeling** relies on symplectic integrators like **Velocity-Verlet** to preserve total energy over planetary evolution timescales.