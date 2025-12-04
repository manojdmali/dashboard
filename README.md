# GPU Monitoring Dashboard

A real-time GPU monitoring dashboard built with React and TypeScript, designed to work with DCGM metrics from Prometheus or TimescaleDB.

## Features

- **Real-time GPU Monitoring**: Live charts showing GPU utilization, temperature, memory usage, and power consumption
- **Multiple Data Sources**: Support for Prometheus, TimescaleDB, or mock data
- **Dynamic API Integration**: All charts use JSON/API calls for dynamic data updates
- **Server Management**: Add/remove GPU servers and manage visibility
- **Responsive Design**: Modern UI with dark theme and glassmorphism effects
- **Export Capabilities**: Export Prometheus configs and TimescaleDB schemas

## API Integration

The dashboard is designed to work with dynamic APIs:

### Endpoints

- `GET /api/metrics/timeseries?range={timeRange}` - Time series metrics data
- `GET /api/gpus` - GPU device information and current metrics
- `GET /api/servers` - Server node information

### Configuration

Copy `.env.example` to `.env` and configure your API endpoints:

```bash
VITE_API_URL=http://localhost:3001/api
VITE_DATA_SOURCE=prometheus
VITE_PROMETHEUS_URL=https://demo.promlabs.com
```

### Data Sources

1. **Mock Data**: Uses built-in mock data for development
2. **Prometheus**: Connects to Prometheus server for DCGM metrics
   - **Demo Mode**: Uses Prometheus Labs demo server (https://demo.promlabs.com)
   - **Production**: Configure your own Prometheus server with DCGM exporter
3. **TimescaleDB**: Direct connection to TimescaleDB for historical data

### Quick Setup with Prometheus Demo

The dashboard comes pre-configured to work with the Prometheus Labs demo server:

1. Set `VITE_DATA_SOURCE=prometheus` in your `.env` file
2. Use `VITE_PROMETHEUS_URL=https://demo.promlabs.com`
3. The dashboard will fetch live metrics and transform them for GPU monitoring visualization

**Note**: The demo uses the 'up' metric as a base and generates realistic GPU metrics patterns. In production, you would query actual DCGM metrics like `DCGM_FI_DEV_GPU_UTIL`, `DCGM_FI_DEV_GPU_TEMP`, etc.

## Installation

```bash
npm install
```

## Development

```bash
# Start with Prometheus demo (default)
npm run dev

# Or start with mock data
VITE_DATA_SOURCE=mock npm run dev
```

## Data Source Configuration

Use the Settings panel in the dashboard to:
- Switch between Mock, Prometheus, and TimescaleDB
- Configure API endpoints
- Test connections
- Quick setup presets for common configurations

## API Response Format

### Time Series Data
```json
{
  "results": [
    {
      "timestamp": 1703001600,
      "time": "10:00:00",
      "DCGM_FI_DEV_GPU_UTIL": 75.2,
      "DCGM_FI_DEV_GPU_TEMP": 72.5,
      "DCGM_FI_DEV_POWER_USAGE": 350
    }
  ]
}
```

### GPU Data
```json
{
  "gpus": [
    {
      "id": "gpu-0",
      "uuid": "GPU-a1b2c3d4-0000-0000-0000-000000000000",
      "name": "NVIDIA A100-SXM4-40GB",
      "hostname": "gpu-node-01",
      "instance": "10.0.1.101:9400",
      "status": "healthy",
      "metrics": {
        "utilization": 78.5,
        "temperature": 72.0,
        "memoryUsed": 27000,
        "memoryTotal": 40960,
        "power": 320,
        "powerLimit": 400
      }
    }
  ]
}
```

## Architecture

- **API Service Layer**: `src/services/api.ts` - Handles all API communication
- **Custom Hooks**: `src/hooks/useAPI.ts` - React hook for data management
- **Mock Data**: `src/data/mockData.json` - Development data
- **Components**: Modular React components with TypeScript

All charts automatically refresh based on the configured interval and fetch data dynamically from the configured API endpoints.