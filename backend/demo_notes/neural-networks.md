## Overview

An **Artificial Neural Network (ANN)** is a computational model inspired by the biological neural networks of animal brains. It consists of interconnected groups of artificial nodes (neurons) that map input vectors to target outputs by learning non-linear feature representations. ANNs—specifically the **Multilayer Perceptron (MLP)**—serve as the foundation for modern deep learning, solving complex non-linear classification, regression, and pattern recognition problems.

**Key idea:** ANNs approximate arbitrary continuous functions by passing weighted inputs through non-linear activation functions across multiple layers, continuously adjusting these weights via backpropagation and gradient descent to minimize output error.

---

## Definitions and Key Terms

*   **Artificial Neuron (Node / Perceptron):** The basic unit of computation. It receives inputs, computes a weighted sum, adds a bias term, and applies an activation function to produce an output.
*   **Weights ($w_{ij}$):** Scalable parameters that quantify the strength of connection between neuron $i$ in one layer and neuron $j$ in the subsequent layer.
*   **Bias ($b_j$):** An affine parameter added to the weighted sum, enabling the activation function to shift along the input axis (acting as a threshold).
*   **Activation Function ($\sigma$ or $f$):** A linear or non-linear mathematical transformation that determines the firing status of a neuron and introduces non-linearity into the network.
*   **Forward Propagation:** The process of feeding input data forward through the network layers to produce a predicted output.
*   **Loss / Cost Function ($L$ or $E$):** A mathematical function measuring the discrepancy between predicted network outputs ($\hat{y}$) and true target labels ($y$).
*   **Backpropagation:** An efficient algorithm that computes the partial derivative (gradient) of the loss function with respect to every weight and bias in the network using the chain rule of calculus.
*   **Learning Rate ($\eta$):** A hyperparameter that controls the step size taken in the direction of the negative gradient during weight updates.
*   **Epoch:** One complete pass of the entire training dataset through the neural network (both forward and backward passes).

---

## How It Works

### 1. Mathematical Model of a Single Neuron

Given an input vector $\mathbf{x} = [x_1, x_2, \dots, x_n]^T$, weight vector $\mathbf{w} = [w_1, w_2, \dots, w_n]^T$, and bias $b$:

$$\text{Net Input } z = \sum_{i=1}^{n} w_i x_i + b = \mathbf{w}^T \mathbf{x} + b$$

$$\text{Output } a = \sigma(z)$$

where $\sigma(\cdot)$ is the activation function.

```
Inputs       Weights       Summation      Activation     Output
  x1 -------> [w1] ----\
  x2 -------> [w2] -----> ( ∑ wi*xi + b ) -> [ σ(z) ] -----> a
  x3 -------> [w3] ----/
```

---

### 2. Activation Functions

Without non-linear activation functions, a multi-layer neural network collapses into a single-layer linear model regardless of its depth.

| Activation Function | Formula $\sigma(z)$ | Derivative $\sigma'(z)$ | Range | Primary Use Case |
| :--- | :--- | :--- | :--- | :--- |
| **Sigmoid** | $\frac{1}{1 + e^{-z}}$ | $\sigma(z)(1 - \sigma(z))$ | $(0, 1)$ | Binary classification output layer |
| **Hyperbolic Tangent (tanh)** | $\frac{e^z - e^{-z}}{e^z + e^{-z}}$ | $1 - \tanh^2(z)$ | $(-1, 1)$ | Hidden layers (zero-centered) |
| **ReLU (Rectified Linear Unit)** | $\max(0, z)$ | $1 \text{ if } z > 0 \text{ else } 0$ | $[0, \infty)$ | Hidden layers (fast, prevents saturation) |
| **Leaky ReLU** | $\max(\alpha z, z) \ (\alpha \approx 0.01)$ | $1 \text{ if } z > 0 \text{ else } \alpha$ | $(-\infty, \infty)$ | Hidden layers (prevents dying ReLU) |
| **Softmax** | $\frac{e^{z_i}}{\sum_{k} e^{z_k}}$ | $\frac{\partial S_i}{\partial z_j} = S_i(\delta_{ij} - S_j)$ | $(0, 1)$ | Multi-class classification output layer |

---

### 3. Architecture of a Multilayer Perceptron (MLP)

An MLP consists of:
1.  **Input Layer:** $n_{in}$ nodes corresponding to the dimensionality of input features (performs no computation).
2.  **Hidden Layer(s):** $L$ hidden layers, each extracting increasingly complex feature abstractions.
3.  **Output Layer:** $n_{out}$ nodes corresponding to task dimensions (e.g., 1 node for binary classification, $K$ nodes for $K$-class classification).

---

### 4. Mathematical Derivation of Backpropagation

Consider a single training instance $(\mathbf{x}, y)$ in a network with Mean Squared Error (MSE) loss:

$$E = \frac{1}{2} \sum_{k} (y_k - a_k^{(L)})^2$$

#### Output Layer Gradient Calculation
For a weight $w_{jk}^{(L)}$ connecting hidden unit $a_j^{(L-1)}$ to output unit $a_k^{(L)}$:

Using the chain rule:

$$\frac{\partial E}{\partial w_{jk}^{(L)}} = \frac{\partial E}{\partial a_k^{(L)}} \cdot \frac{\partial a_k^{(L)}}{\partial z_k^{(L)}} \cdot \frac{\partial z_k^{(L)}}{\partial w_{jk}^{(L)}}$$

1.  $\frac{\partial E}{\partial a_k^{(L)}} = -(y_k - a_k^{(L)})$
2.  $\frac{\partial a_k^{(L)}}{\partial z_k^{(L)}} = \sigma'(z_k^{(L)})$
3.  $\frac{\partial z_k^{(L)}}{\partial w_{jk}^{(L)}} = a_j^{(L-1)}$

Define the **error term (delta)** for node $k$ in layer $L$:

$$\delta_k^{(L)} = \frac{\partial E}{\partial z_k^{(L)}} = -(y_k - a_k^{(L)}) \cdot \sigma'(z_k^{(L)})$$

Thus:

$$\frac{\partial E}{\partial w_{jk}^{(L)}} = \delta_k^{(L)} a_j^{(L-1)}, \quad \frac{\partial E}{\partial b_k^{(L)}} = \delta_k^{(L)}$$

#### Hidden Layer Gradient Calculation
For a weight $w_{ij}^{(L-1)}$ connecting layer $L-2$ unit $a_i^{(L-2)}$ to hidden unit $a_j^{(L-1)}$:

$$\frac{\partial E}{\partial w_{ij}^{(L-1)}} = \frac{\partial E}{\partial z_j^{(L-1)}} \cdot \frac{\partial z_j^{(L-1)}}{\partial w_{ij}^{(L-1)}} = \delta_j^{(L-1)} a_i^{(L-2)}$$

where the hidden error term $\delta_j^{(L-1)}$ accumulates error propagated back from all units $k$ in layer $L$:

$$\delta_j^{(L-1)} = \left( \sum_{k} \frac{\partial E}{\partial z_k^{(L)}} \frac{\partial z_k^{(L)}}{\partial a_j^{(L-1)}} \right) \frac{\partial a_j^{(L-1)}}{\partial z_j^{(L-1)}} = \left( \sum_{k} \delta_k^{(L)} w_{jk}^{(L)} \right) \cdot \sigma'(z_j^{(L-1)})$$

#### Weight Update Rule (Gradient Descent)
With learning rate $\eta$:

$$w_{ij}^{\text{new}} = w_{ij}^{\text{old}} - \eta \frac{\partial E}{\partial w_{ij}}$$

$$b_{j}^{\text{new}} = b_{j}^{\text{old}} - \eta \frac{\partial E}{\partial b_{j}}$$

---

## Worked Example

### System Specification
We construct a simple 2-2-1 Neural Network with Sigmoid activation functions on all neurons and MSE loss.

```
Input Layer          Hidden Layer          Output Layer
  (x1) ------------->  (h1) ---------------\
          \       /           \             \
           \     /             \             \
            \   /               \             > (o1) --> Output
             \ /                 \           /
              X                   \         /
             / \                   \       /
            /   \                   \     /
          /       \                  \   /
  (x2) ------------->  (h2) ------------/
```

#### Given Parameters:
*   **Inputs:** $x_1 = 0.05$, $x_2 = 0.10$
*   **Target:** $t = 0.01$
*   **Learning rate:** $\eta = 0.5$
*   **Hidden Layer Weights & Biases:**
    *   $w_{11}^{(1)} = 0.15$, $w_{12}^{(1)} = 0.20$, $b_1^{(1)} = 0.35$ (for $h_1$)
    *   $w_{21}^{(1)} = 0.25$, $w_{22}^{(1)} = 0.30$, $b_2^{(1)} = 0.35$ (for $h_2$)
*   **Output Layer Weights & Biases:**
    *   $w_{11}^{(2)} = 0.40$, $w_{21}^{(2)} = 0.45$, $b_1^{(2)} = 0.60$ (for $o_1$)

*Note on notation:* $w_{ij}^{(l)}$ connects node $i$ from layer $l-1$ to node $j$ in layer $l$.

---

### Step 1: Forward Pass

#### 1. Calculate Hidden Node $h_1$:
$$z_{h1} = w_{11}^{(1)} x_1 + w_{12}^{(1)} x_2 + b_1^{(1)} = (0.15 \times 0.05) + (0.20 \times 0.10) + 0.35 = 0.0075 + 0.02 + 0.35 = 0.3775$$

$$a_{h1} = \sigma(z_{h1}) = \frac{1}{1 + e^{-0.3775}} = \frac{1}{1 + 0.685575} \approx 0.593270$$

#### 2. Calculate Hidden Node $h_2$:
$$z_{h2} = w_{21}^{(1)} x_1 + w_{22}^{(1)} x_2 + b_2^{(1)} = (0.25 \times 0.05) + (0.30 \times 0.10) + 0.35 = 0.0125 + 0.03 + 0.35 = 0.3925$$

$$a_{h2} = \sigma(z_{h2}) = \frac{1}{1 + e^{-0.3925}} = \frac{1}{1 + 0.675367} \approx 0.596884$$

#### 3. Calculate Output Node $o_1$:
$$z_{o1} = w_{11}^{(2)} a_{h1} + w_{21}^{(2)} a_{h2} + b_1^{(2)} = (0.40 \times 0.593270) + (0.45 \times 0.596884) + 0.60 = 0.237308 + 0.268598 + 0.60 = 1.105906$$

$$a_{o1} = \sigma(z_{o1}) = \frac{1}{1 + e^{-1.105906}} = \frac{1}{1 + 0.330913} \approx 0.751365$$

#### 4. Calculate Mean Squared Error ($E$):
$$E = \frac{1}{2} (t - a_{o1})^2 = \frac{1}{2} (0.01 - 0.751365)^2 = \frac{1}{2} (-0.741365)^2 = \frac{1}{2} (0.549622) \approx 0.274811$$

---

### Step 2: Backward Pass (Computing Gradients & Updating Weights)

#### 1. Update Output Layer Weight $w_{11}^{(2)}$:
We apply the chain rule to compute $\frac{\partial E}{\partial w_{11}^{(2)}}$:

$$\frac{\partial E}{\partial a_{o1}} = -(t - a_{o1}) = -(0.01 - 0.751365) = 0.741365$$

$$\frac{\partial a_{o1}}{\partial z_{o1}} = a_{o1}(1 - a_{o1}) = 0.751365 \times (1 - 0.751365) = 0.751365 \times 0.248635 = 0.186816$$

Define Output Delta:
$$\delta_{o1} = \frac{\partial E}{\partial z_{o1}} = \frac{\partial E}{\partial a_{o1}} \cdot \frac{\partial a_{o1}}{\partial z_{o1}} = 0.741365 \times 0.186816 = 0.138499$$

$$\frac{\partial z_{o1}}{\partial w_{11}^{(2)}} = a_{h1} = 0.593270$$

Gradient:
$$\frac{\partial E}{\partial w_{11}^{(2)}} = \delta_{o1} \cdot a_{h1} = 0.138499 \times 0.593270 = 0.082167$$

Update Weight $w_{11}^{(2)}$:
$$w_{11}^{(2) \text{ new}} = w_{11}^{(2)} - \eta \frac{\partial E}{\partial w_{11}^{(2)}} = 0.40 - (0.5 \times 0.082167) = 0.40 - 0.041084 = \mathbf{0.358916}$$

Update Output Bias $b_1^{(2)}$:
$$b_1^{(2) \text{ new}} = b_1^{(2)} - \eta \cdot \delta_{o1} = 0.60 - (0.5 \times 0.138499) = 0.60 - 0.069250 = \mathbf{0.530750}$$

---

#### 2. Update Hidden Layer Weight $w_{11}^{(1)}$:
We calculate $\frac{\partial E}{\partial w_{11}^{(1)}}$ using the chain rule:

$$\frac{\partial E}{\partial a_{h1}} = \delta_{o1} \cdot w_{11}^{(2)} = 0.138499 \times 0.40 = 0.055400$$

$$\frac{\partial a_{h1}}{\partial z_{h1}} = a_{h1}(1 - a_{h1}) = 0.593270 \times (1 - 0.593270) = 0.593270 \times 0.406730 = 0.241301$$

Define Hidden Delta:
$$\delta_{h1} = \frac{\partial E}{\partial a_{h1}} \cdot \frac{\partial a_{h1}}{\partial z_{h1}} = 0.055400 \times 0.241301 = 0.013368$$

$$\frac{\partial z_{h1}}{\partial w_{11}^{(1)}} = x_1 = 0.05$$

Gradient:
$$\frac{\partial E}{\partial w_{11}^{(1)}} = \delta_{h1} \cdot x_1 = 0.013368 \times 0.05 = 0.0006684$$

Update Weight $w_{11}^{(1)}$:
$$w_{11}^{(1) \text{ new}} = w_{11}^{(1)} - \eta \frac{\partial E}{\partial w_{11}^{(1)}} = 0.15 - (0.5 \times 0.0006684) = 0.15 - 0.0003342 = \mathbf{0.149666}$$

---

### Step 3: Summary of Weight Updates

| Parameter | Initial Value | Gradient $\frac{\partial E}{\partial \theta}$ | Update ($\eta = 0.5$) | New Value |
| :--- | :--- | :--- | :--- | :--- |
| $w_{11}^{(2)}$ | $0.400000$ | $0.082167$ | $-0.041084$ | $\mathbf{0.358916}$ |
| $b_1^{(2)}$ | $0.600000$ | $0.138499$ | $-0.069250$ | $\mathbf{0.530750}$ |
| $w_{11}^{(1)}$ | $0.150000$ | $0.000668$ | $-0.000334$ | $\mathbf{0.149666}$ |

---

## Algorithm and Pseudocode

### High-Level Pseudocode for MLP Training

```text
Algorithm: Train_MLP(X, Y, layers, epochs, learning_rate)
Input: Training inputs X, Target labels Y, Architecture layers, Epochs, Learning rate eta
Output: Updated weights W and biases B

Initialize weights W randomly (e.g., Xavier/He initialization)
Initialize biases B to zeros

For epoch = 1 to epochs do:
    For each training sample (x, y) in (X, Y) do:
        // 1. Forward Pass
        a[0] = x
        For l = 1 to L do:
            z[l] = W[l] * a[l-1] + B[l]
            a[l] = activation(z[l])
        End For
        
        // 2. Compute Loss
        loss = compute_loss(a[L], y)
        
        // 3. Backward Pass (Backpropagation)
        delta[L] = grad_loss(a[L], y) * grad_activation(z[L])
        For l = L-1 down to 1 do:
            delta[l] = (W[l+1]^T * delta[l+1]) * grad_activation(z[l])
        End For
        
        // 4. Parameter Update
        For l = 1 to L do:
            W[l] = W[l] - learning_rate * (delta[l] * a[l-1]^T)
            B[l] = B[l] - learning_rate * delta[l]
        End For
    End For
End For
Return W, B
```

---

## Python Code Implementation

A standard NumPy implementation of a Multilayer Perceptron trained on the non-linear XOR function:

```python
import numpy as np

class MultilayerPerceptron:
    def __init__(self, input_dim, hidden_dim, output_dim, learning_rate=0.5):
        self.lr = learning_rate
        
        # He/Xavier initialization of weights
        np.random.seed(42)
        self.W1 = np.random.randn(input_dim, hidden_dim) * np.sqrt(2.0 / input_dim)
        self.b1 = np.zeros((1, hidden_dim))
        self.W2 = np.random.randn(hidden_dim, output_dim) * np.sqrt(2.0 / hidden_dim)
        self.b2 = np.zeros((1, output_dim))

    def _sigmoid(self, z):
        return 1.0 / (1.0 + np.exp(-z))

    def _sigmoid_derivative(self, a):
        # Derivative in terms of activated output a = sigmoid(z)
        return a * (1.0 - a)

    def forward(self, X):
        """Forward pass through network."""
        self.z1 = np.dot(X, self.W1) + self.b1
        self.a1 = self._sigmoid(self.z1)
        self.z2 = np.dot(self.a1, self.W2) + self.b2
        self.a2 = self._sigmoid(self.z2)
        return self.a2

    def backward(self, X, y, output):
        """Backward pass (Backpropagation) computing gradients and updating weights."""
        m = X.shape[0]
        
        # Loss derivative w.r.t z2 (MSE Loss: 0.5 * (y - output)^2)
        # dL/d(output) = -(y - output); d(output)/dz2 = output * (1 - output)
        delta2 = (output - y) * self._sigmoid_derivative(output)
        
        dW2 = np.dot(self.a1.T, delta2) / m
        db2 = np.sum(delta2, axis=0, keepdims=True) / m
        
        # Error backpropagated to hidden layer
        delta1 = np.dot(delta2, self.W2.T) * self._sigmoid_derivative(self.a1)
        
        dW1 = np.dot(X.T, delta1) / m
        db1 = np.sum(delta1, axis=0, keepdims=True) / m
        
        # Gradient descent parameter update
        self.W2 -= self.lr * dW2
        self.b2 -= self.lr * db2
        self.W1 -= self.lr * dW1
        self.b1 -= self.lr * db1

    def train(self, X, y, epochs=10000):
        for epoch in range(1, epochs + 1):
            output = self.forward(X)
            self.backward(X, y, output)
            if epoch % 2000 == 0:
                loss = np.mean(0.5 * (y - output) ** 2)
                print(f"Epoch {epoch:5d} | Loss: {loss:.6f}")

# Example Usage: Learning Non-Linear XOR Logic Gate
if __name__ == "__main__":
    X = np.array([[0, 0],
                  [0, 1],
                  [1, 0],
                  [1, 1]])
    
    y = np.array([[0],
                  [1],
                  [1],
                  [0]])

    mlp = MultilayerPerceptron(input_dim=2, hidden_dim=4, output_dim=1, learning_rate=1.0)
    print("Training MLP on XOR Problem...")
    mlp.train(X, y, epochs=10000)

    print("\nInference Results after Training:")
    predictions = mlp.forward(X)
    for i in range(len(X)):
        print(f"Input: {X[i]} -> Predicted: {predictions[i][0]:.4f} (Target: {y[i][0]})")
```

---

## Complexity / Analysis

| Component / Metric | Complexity | Justification |
| :--- | :--- | :--- |
| **Forward Pass Time (per sample)** | $\mathcal{O}\left(\sum_{l=1}^{L} n_{l-1} \cdot n_l\right)$ | Matrix-vector multiplications across all $L$ layers. |
| **Backward Pass Time (per sample)**| $\mathcal{O}\left(\sum_{l=1}^{L} n_{l-1} \cdot n_l\right)$ | Transposed weight multiplications and element-wise gradient computations. |
| **Space Complexity (Memory)** | $\mathcal{O}\left(\sum_{l=1}^{L} n_{l-1} \cdot n_l + \sum_{l=0}^{L} n_l\right)$ | Stores weight matrices, bias vectors, and layer activations for backprop. |

### Structural Vulnerabilities and Convergence Bottlenecks

1.  **Vanishing Gradient Problem:**
    *   Occurs when deep networks use saturated activation functions (e.g., Sigmoid, Tanh).
    *   Since $\sigma'(z) \le 0.25$, multiplying many terms less than 1 during backpropagation causes gradients in early layers to approach 0 ($\lim_{L \to \infty} \delta^{(1)} = 0$).
    *   *Solution:* Use **ReLU**, **Leaky ReLU**, or **Skip Connections (ResNets)**.
2.  **Exploding Gradient Problem:**
    *   Gradients grow exponentially large when weight values $|w_{ij}| > 1$, causing parameter updates to oscillate unstable or result in `NaN` overflows.
    *   *Solution:* **Gradient Clipping** and proper weight initialization (e.g., **He/Xavier Initialization**).
3.  **Non-Convex Optimization:**
    *   The loss landscape of deep networks contains many local minima, saddle points, and flat plateaus. Standard SGD can get stuck in local minima; momentum-based optimizers (Adam, RMSProp) mitigate this.

---

## Diagrams

### 1. Overall MLP Architecture Pipeline

```mermaid
graph LR
    subgraph Inputs
        X1["x1"]
        X2["x2"]
    end
    subgraph Hidden Layer
        H1["h1"]
        H2["h2"]
        H3["h3"]
    end
    subgraph Output Layer
        O1["o1"]
    end

    X1 --> H1
    X1 --> H2
    X1 --> H3
    X2 --> H1
    X2 --> H2
    X2 --> H3

    H1 --> O1
    H2 --> O1
    H3 --> O1
```
*Figure 1: Fully connected Feedforward Multilayer Perceptron (2 inputs, 3 hidden nodes, 1 output node).*

---

### 2. Information Flow in Neural Network Training

```mermaid
graph TD
    A["Input Data X"] --> B["Forward Pass: Compute Activations"]
    B --> C["Compute Loss L(y, a_L)"]
    C --> D["Backward Pass: Chain Rule Gradients"]
    D --> E["Update Weights: W = W - η * dL/dW"]
    E --> F{"Loss Converged?"}
    F -- No --> B
    F -- Yes --> G["Trained Model Ready"]
```
*Figure 2: Complete Iterative Training Loop of an Artificial Neural Network.*

---

## Comparison

| Feature / Metric | Multilayer Perceptron (MLP) | Logistic Regression | Convolutional Neural Network (CNN) | Recurrent Neural Network (RNN) |
| :--- | :--- | :--- | :--- | :--- |
| **Model Nature** | Non-linear multi-layer | Linear single-layer | Spatial grid-based | Sequential / Temporal |
| **Feature Extraction** | Learned end-to-end | Manual engineering required | Automatic 2D spatial feature extraction | Automatic temporal sequence extraction |
| **Parameters** | $(d \times h) + (h \times k)$ (High) | $d + 1$ (Very Low) | Weight sharing via filters (Efficient) | Shared weight matrices across time steps |
| **Decision Boundary** | Highly non-linear | Linear planar | Complex high-dimensional spatial | Complex dynamic temporal |
| **Primary Domain** | Tabular data, basic classification | Simple binary classification | Computer Vision, Image recognition | NLP, Time-series analysis |

---

## Common Mistakes and Exam Tips

*   **Forgetting to Apply Chain Rule Derivative of Activation Function:**
    *   *Mistake:* Writing $\delta_k = (y_k - a_k)$.
    *   *Correction:* Always multiply by the derivative of the node's activation function: $\delta_k = -(y_k - a_k) \cdot \sigma'(z_k)$.
*   **Confusing Node Output ($a$) with Net Sum Input ($z$):**
    *   Remember that $\frac{\partial z}{\partial w} = a_{\text{previous layer}}$, while activation functions are computed as $a = \sigma(z)$.
*   **Zero Initialization of Weights:**
    *   *Mistake:* Initializing all weights to $0$.
    *   *Result:* All neurons in a hidden layer compute identical values during forward pass and receive identical updates during backpropagation (**Symmetry Problem**).
    *   *Rule:* Always initialize weights with small random values (e.g., Xavier or He initialization). Biases can be initialized to zero.
*   **Confusing Epoch, Batch Size, and Iteration:**
    *   *Epoch:* One complete pass over the entire dataset.
    *   *Batch Size:* Number of training instances evaluated in one forward/backward update step.
    *   *Iteration:* Number of batches processed to complete 1 epoch ($\text{Iterations} = \frac{\text{Total Samples}}{\text{Batch Size}}$).
*   **Omitting Biases in Forward Steps:**
    *   Always verify if the exam problem specifies non-zero bias terms before solving numerical traces.

---

## Exam Questions and Model Answers

### Question 1 (2 Marks)
**Why can a single-layer perceptron not solve the XOR problem?**

**Model Answer:**
A single-layer perceptron can only form linear decision boundaries ($\mathbf{w}^T \mathbf{x} + b = 0$). The XOR logic function is non-linearly separable because no single straight line can isolate the outputs $1$ at $(0,1)$ and $(1,0)$ from the outputs $0$ at $(0,0)$ and $(1,1)$. Solving XOR requires at least one hidden layer to project inputs into a higher-dimensional space where they become linearly separable.

---

### Question 2 (4 Marks)
**Explain the Vanishing Gradient Problem. State two methods used to mitigate it.**

**Model Answer:**
*   **Definition:** The vanishing gradient problem occurs in deep networks using saturated activation functions like Sigmoid or Tanh. During backpropagation, the gradients are repeatedly multiplied by small derivatives ($\sigma'(z) \le 0.25$) according to the chain rule. As errors propagate back to early layers, the gradients vanish exponentially toward zero ($\frac{\partial E}{\partial W^{(1)}} \approx 0$), halting weight updates in lower layers.
*   **Mitigation Techniques:**
    1.  **Use ReLU / Leaky ReLU Activations:** ReLU has a constant derivative of $1$ for all positive inputs ($z > 0$), preventing gradient attenuation.
    2.  **Batch Normalization / Residual Connections:** Standardizes layer inputs to keep $z$ in non-saturated regions, while skip connections (ResNets) allow gradients to flow unimpeded directly back through the network.

---

### Question 3 (10 Marks)
**Derive the weight update rule for a hidden-to-output weight $w_{jk}^{(L)}$ and an input-to-hidden weight $w_{ij}^{(L-1)}$ in a Multilayer Perceptron using Mean Squared Error loss.**

**Model Answer:**
*   **Loss Function Definition:**
    $$E = \frac{1}{2} \sum_{k} (y_k - a_k^{(L)})^2$$

*   **Part 1: Output Layer Weight Update ($w_{jk}^{(L)}$)**
    Using the chain rule:
    $$\frac{\partial E}{\partial w_{jk}^{(L)}} = \frac{\partial E}{\partial a_k^{(L)}} \cdot \frac{\partial a_k^{(L)}}{\partial z_k^{(L)}} \cdot \frac{\partial z_k^{(L)}}{\partial w_{jk}^{(L)}}$$
    
    1.  $\frac{\partial E}{\partial a_k^{(L)}} = -(y_k - a_k^{(L)})$
    2.  $\frac{\partial a_k^{(L)}}{\partial z_k^{(L)}} = \sigma'(z_k^{(L)})$
    3.  $\frac{\partial z_k^{(L)}}{\partial w_{jk}^{(L)}} = a_j^{(L-1)}$

    Define output error term $\delta_k^{(L)}$:
    $$\delta_k^{(L)} = \frac{\partial E}{\partial z_k^{(L)}} = -(y_k - a_k^{(L)}) \sigma'(z_k^{(L)})$$
    
    Therefore:
    $$\frac{\partial E}{\partial w_{jk}^{(L)}} = \delta_k^{(L)} a_j^{(L-1)}$$
    
    Weight Update:
    $$w_{jk}^{(L) \text{ new}} = w_{jk}^{(L)} - \eta \cdot \delta_k^{(L)} a_j^{(L-1)}$$

*   **Part 2: Hidden Layer Weight Update ($w_{ij}^{(L-1)}$)**
    Using the chain rule:
    $$\frac{\partial E}{\partial w_{ij}^{(L-1)}} = \left( \sum_{k} \frac{\partial E}{\partial z_k^{(L)}} \cdot \frac{\partial z_k^{(L)}}{\partial a_j^{(L-1)}} \right) \cdot \frac{\partial a_j^{(L-1)}}{\partial z_j^{(L-1)}} \cdot \frac{\partial z_j^{(L-1)}}{\partial w_{ij}^{(L-1)}}$$
    
    1.  $\frac{\partial E}{\partial z_k^{(L)}} = \delta_k^{(L)}$
    2.  $\frac{\partial z_k^{(L)}}{\partial a_j^{(L-1)}} = w_{jk}^{(L)}$
    3.  $\frac{\partial a_j^{(L-1)}}{\partial z_j^{(L-1)}} = \sigma'(z_j^{(L-1)})$
    4.  $\frac{\partial z_j^{(L-1)}}{\partial w_{ij}^{(L-1)}} = a_i^{(L-2)}$

    Define hidden error term $\delta_j^{(L-1)}$:
    $$\delta_j^{(L-1)} = \left( \sum_{k} \delta_k^{(L)} w_{jk}^{(L)} \right) \cdot \sigma'(z_j^{(L-1)})$$
    
    Therefore:
    $$\frac{\partial E}{\partial w_{ij}^{(L-1)}} = \delta_j^{(L-1)} a_i^{(L-2)}$$
    
    Weight Update:
    $$w_{ij}^{(L-1) \text{ new}} = w_{ij}^{(L-1)} - \eta \cdot \delta_j^{(L-1)} a_i^{(L-2)}$$

---

## Summary

*   **Artificial Neural Networks (ANNs)** are powerful non-linear function approximators that map inputs to outputs using layers of interconnected nodes.
*   **Activation Functions** (e.g., Sigmoid, Tanh, ReLU) introduce non-linearity, enabling networks to solve complex non-linearly separable problems like XOR.
*   **Forward Propagation** calculates layer-by-layer activations to generate predictions and evaluate total output loss.
*   **Backpropagation** applies the chain rule backward from the output layer to efficiently calculate error gradients for all parameters.
*   **Gradient Descent** updates weights and biases in the direction of steepest descent ($\theta_{\text{new}} = \theta_{\text{old}} - \eta \nabla_\theta E$) to minimize total loss.