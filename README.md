# Mobile App - Tienda Premium & Pasarela de Pagos

Esta es la aplicación móvil del proyecto, construida con **React Native (Expo)**, **TypeScript** y **Redux Toolkit**.

---

## 🏗️ Arquitectura de la Aplicación

La aplicación sigue los principios de **Clean Architecture** estructurada en capas desacopladas, lo que facilita el mantenimiento, testabilidad e independencia de tecnologías externas.

Adicionalmente, la UI está organizada bajo la metodología de **Atomic Design** en la capa de presentación.

### Capas del Proyecto

```
src/
├── domain/            # Capa del Dominio (Reglas de negocio puras, Entidades, Enums, Puertos)
│   ├── entities/      # Entidades (Product, Transaction, CardData, etc.)
│   ├── enums/         # Enums de Negocio (TransactionStatus, TransactionType)
│   └── ports/         # Puertos/Interfaces (Definición de contratos para repositorios y gateways)
│
├── infrastructure/    # Capa de Infraestructura (Implementación de puertos, APIs, almacenamiento local)
│   ├── adapters/      # Adaptadores de Entrada/Salida (WompiApiAdapter, ApiClient, SecureStorageAdapter)
│   └── config/        # Configuraciones de entorno (Variables de entorno)
│
├── presentation/      # Capa de Presentación (Interfaz de usuario y controladores visuales)
│   ├── theme/         # Colores y tipografía del sistema de diseño
│   └── components/    # Componentes de UI (Organizados por Atomic Design)
│       ├── atoms/     # Átomos (Componentes básicos: Button, Input, Badge)
│       ├── molecules/ # Moléculas (Combinación de átomos: ProductCard, CreditCardForm, StepIndicator)
│       ├── organisms/ # Organismos (Componentes complejos interactivos: CustomerForm, OnboardingBackdrop)
│       └── templates/ # Plantillas de pantallas (OnboardingTemplate, AnimatedSplash)
│
└── store/             # Capa de Aplicación / Estado (Redux Toolkit & RTK Query)
    ├── api/           # Endpoints de comunicación y consultas de caché (wompiApi, transactionApi, productApi)
    ├── slices/        # Slices de estado global (onboardingState, etc.)
    └── store.ts       # Configuración central del Store de Redux
```

---

## 💳 Flujo de Tokenización de Tarjeta y Creación de Transacción

Para mantener la máxima seguridad siguiendo los estándares de Wompi y PCI-DSS:
1. **La Llave Pública (`public_key`)** se utiliza en la app móvil exclusivamente para obtener términos y tokenizar la tarjeta directamente contra Wompi.
2. **La Llave Privada (`private_key`)** **NUNCA** se expone ni se almacena en el cliente; reside exclusivamente en el Backend seguro.
3. El proceso de cobro se efectúa llamando a nuestro backend (`transaction-api`), el cual se comunica internamente de servidor a servidor usando la llave privada.

### Diagrama del Flujo de Pago

```mermaid
sequenceDiagram
    autonumber
    actor Cliente as Cliente (App UI)
    participant SF as CreditCardForm (Validation)
    participant WA as WompiApiAdapter (Frontend Client)
    participant Wompi as Pasarela Wompi (API Externa)
    participant TA as TransactionApiAdapter
    participant Back as Backend API (Servidor Seguro)

    Cliente->>SF: Llena datos de tarjeta y presiona "Pagar"
    Note over SF: Valida número, CVC, fecha de expiración y tipo
    SF->>WA: Envía datos de tarjeta limpios
    WA->>Wompi: POST /tokens/cards (usando Llave Pública)
    Note over Wompi: Encripta datos confidenciales
    Wompi-->>WA: Retorna Token ID (ej. "tok_sec_...")
    WA-->>SF: Devuelve Token ID de la tarjeta
    SF->>TA: Envía (Token ID + Datos de Cliente + Acceptance Token + Carrito)
    TA->>Back: POST /transactions (Crear Transacción en Backend)
    Note over Back: Backend firma y procesa el cobro usando la Llave Privada contra Wompi
    Back-->>TA: Retorna estado de transacción (APPROVED, DECLINED, etc.)
    TA-->>Cliente: Muestra pantalla final de confirmación de pago
```

### Detalle del Paso a Paso en Código

1. **Captura y Validación de Datos de Tarjeta (`CreditCardForm.tsx`)**:
   El formulario de tarjeta utiliza `react-hook-form` y validaciones con `zod` para verificar la longitud del número de tarjeta, el formato del CVC y la fecha de expiración. Además, detecta en tiempo real si el bin corresponde a Visa/Mastercard (Crédito/Débito) y deshabilita el input de CVC hasta que el usuario empiece a escribir.

2. **Petición del Token de Aceptación (Acceptance Token)**:
   Antes de tokenizar la tarjeta, el modal llama al endpoint `/merchants/{public_key}` usando el hook `useGetAcceptanceTokenQuery` para obtener el ID de aceptación legal vigente y los términos y condiciones de Wompi.

3. **Tokenización de Tarjeta (`WompiApi.adapter.ts` -> `/tokens/cards`)**:
   Una vez que el usuario presiona el botón de envío y los términos son aceptados, se invoca `tokenizeCard` de `wompiApi.ts` enviando los datos confidenciales de la tarjeta directamente a Wompi. Wompi responde con un token temporal seguro (por ejemplo: `tok_sec_1234_abc...`).

4. **Creación de la Transacción (`TransactionApi.adapter.ts` -> `/transactions`)**:
    El Token ID retornado de Wompi, el token de aceptación (`acceptanceToken`), los datos del cliente (`CustomerInfo`) y el costo total del carrito se empaquetan y se envían a nuestra propia API local a través de `createTransaction` (`transactionApi.ts`). El servidor recibe estos datos de forma segura, firma la transacción usando la firma SHA-256 (junto con la llave privada) y efectúa el cobro real.

---

## 🚀 Comandos para Ejecutar el Proyecto

### 1. Instalación de Dependencias
```bash
npm install
```

### 2. Levantar el Servidor de Desarrollo (Expo)
```bash
npm run start
# o alternativamente:
npx expo start
```

### 3. Ejecutar en Emuladores Locales
- **Para Android:**
  ```bash
  npm run android
  ```
- **Para iOS:**
  ```bash
  npm run ios
  ```

### 4. Pruebas Unitarias y Cobertura
- **Ejecutar todos los tests:**
  ```bash
  npm run test
  ```
- **Ejecutar tests con reporte de cobertura (Jest):**
  ```bash
  npm run test:cov
  ```

---

## 📦 Construcción de APK e IPA con EAS (Expo Application Services)

Para compilar binarios de distribución (`.apk` y `.ipa`) se utiliza **EAS Build**.

### Prerrequisitos
1. Instalar la herramienta CLI de EAS de forma global:
   ```bash
   npm install -g eas-cli
   ```
2. Iniciar sesión en tu cuenta de Expo:
   ```bash
   eas login
   ```
3. Inicializar la configuración de EAS en el proyecto:
   ```bash
   eas build:configure
   ```

### 🤖 Generar APK (Android)

Para generar un archivo `.apk` instalable directamente en dispositivos físicos para pruebas (en lugar del formato por defecto `.aab` de Google Play), asegúrate de tener una configuración similar en tu `eas.json`:

```json
{
  "build": {
    "preview": {
      "android": {
        "buildType": "apk"
      }
    }
  }
}
```

Luego ejecuta el comando de compilación:
```bash
eas build --platform android --profile preview
```

### 🍏 Generar IPA (iOS)

> [!NOTE]
> La generación de un archivo `.ipa` de distribución para dispositivos físicos requiere obligatoriamente una cuenta de **Apple Developer** (suscripción de pago) para firmar el código.

- **Generar IPA de Producción (App Store o Ad Hoc):**
  ```bash
  eas build --platform ios --profile production
  ```

- **Generar simulador (.app) para pruebas locales en macOS:**
  Si deseas probar el build de distribución en un simulador sin firma de Apple Developer, puedes configurar el perfil con `"simulator": true` y correr:
  ```bash
  eas build --platform ios --profile preview
  ```
