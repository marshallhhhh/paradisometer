const LATITUDE = -43.2
const LONGITUDE = 147.8

const PAST_DAYS = 0
const FORECAST_DAYS = 3
const TIMEZONE = 'Australia/Hobart'

//https://api.open-meteo.com/v1/forecast?latitude=-43.2&longitude=147.8&daily=weather_code,temperature_2m_max,temperature_2m_min&hourly=temperature_2m,wet_bulb_temperature_2m&past_days=1&forecast_days=3
export async function fetchForecast() {
    const data = await fetchStandardForecast()
    const marineForecast = await fetchMarineForecast()

    var { time, ...fields } = data.daily;
    const daily = time.map((date, index) => ({
        date,
        ...Object.fromEntries(
            Object.entries(fields).map(([key, values]) => [
                key,
                values[index]
            ])
        ),
        wave_height_max: marineForecast.daily.wave_height_max[index]
    }))

    const deltaT = data.hourly.temperature_2m.map((temperature, index) => 
        temperature - data.hourly.wet_bulb_temperature_2m[index]
    )

    return {
        hourly: {
            ...data.hourly,
            wave_height: marineForecast.hourly.wave_height,
            deltaT
        },
        daily
    }
}

async function fetchStandardForecast() {
    const hourlyWeatherVariables = [
        'temperature_2m',
        'wet_bulb_temperature_2m'
    ]

    const dailyWeatherVariables = [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min'
    ]

    let url = new URL('https://api.open-meteo.com/v1/forecast')
    url.searchParams.append('latitude', LATITUDE)
    url.searchParams.append('longitude', LONGITUDE)
    url.searchParams.append('hourly', hourlyWeatherVariables.join(','))
    url.searchParams.append('daily', dailyWeatherVariables.join(','))
    url.searchParams.append('past_days', PAST_DAYS)
    url.searchParams.append('forecast_days', FORECAST_DAYS)
    url.searchParams.append('timezone', TIMEZONE)
    url.searchParams.append('models', 'jma_seamless')

    const response = await fetch(url)
    const data = await response.json();

    return data
}

async function fetchMarineForecast() {
    let url = new URL('https://marine-api.open-meteo.com/v1/marine')

    url.searchParams.append('latitude', LATITUDE)
    url.searchParams.append('longitude', LONGITUDE)
    url.searchParams.append('hourly', 'wave_height')
    url.searchParams.append('daily', 'wave_height_max')
    url.searchParams.append('past_days', PAST_DAYS)
    url.searchParams.append('forecast_days', FORECAST_DAYS)
    url.searchParams.append('timezone', TIMEZONE)
    url.searchParams.append('models', 'best_match')

    const response = await fetch(url)
    const data = await response.json();

    return data
}