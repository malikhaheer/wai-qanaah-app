import { AsrSchoolId, CalculationMethodId } from './packConfig';

export interface CityPreset {
  name: string;
  country: string;
  region?: string;
  latitude: number;
  longitude: number;
}

export const PRESET_CITIES: CityPreset[] = [
  // Pakistan — Islamabad Capital Territory
  { name: 'Islamabad', country: 'Pakistan', region: 'Pakistan — Islamabad', latitude: 33.6844, longitude: 73.0479 },

  // Pakistan — Punjab
  { name: 'Ahmedpur East', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.1436, longitude: 71.2572 },
  { name: 'Arifwala', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.2906, longitude: 73.0657 },
  { name: 'Attock', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 33.7667, longitude: 72.3609 },
  { name: 'Bahawalnagar', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.9987, longitude: 73.2536 },
  { name: 'Bahawalpur', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.3956, longitude: 71.6836 },
  { name: 'Bhakkar', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.6253, longitude: 71.0657 },
  { name: 'Bhalwal', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.2653, longitude: 72.8981 },
  { name: 'Burewala', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.1667, longitude: 72.65 },
  { name: 'Chakwal', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.9328, longitude: 72.863 },
  { name: 'Chiniot', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.72, longitude: 72.9789 },
  { name: 'Chishtian', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.7958, longitude: 72.8577 },
  { name: 'Daska', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.3242, longitude: 74.3504 },
  { name: 'Depalpur', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.669, longitude: 73.6531 },
  { name: 'Dera Ghazi Khan', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.0489, longitude: 70.6455 },
  { name: 'Faisalabad', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.4504, longitude: 73.135 },
  { name: 'Gojra', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.1492, longitude: 72.6832 },
  { name: 'Gujranwala', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.1877, longitude: 74.1945 },
  { name: 'Gujrat', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.5731, longitude: 74.075 },
  { name: 'Hafizabad', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.0709, longitude: 73.688 },
  { name: 'Haroonabad', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.61, longitude: 73.138 },
  { name: 'Hasilpur', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.6967, longitude: 72.5567 },
  { name: 'Jaranwala', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.3342, longitude: 73.4194 },
  { name: 'Jhang', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.2681, longitude: 72.3181 },
  { name: 'Jhelum', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.9425, longitude: 73.7257 },
  { name: 'Kamalia', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.7271, longitude: 72.6461 },
  { name: 'Kamoke', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.9765, longitude: 74.222 },
  { name: 'Kasur', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.1179, longitude: 74.4408 },
  { name: 'Khanewal', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.3017, longitude: 71.9321 },
  { name: 'Khanpur', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 28.6474, longitude: 70.6569 },
  { name: 'Kharian', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.811, longitude: 73.865 },
  { name: 'Khushab', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.2967, longitude: 72.3525 },
  { name: 'Kot Addu', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.469, longitude: 70.967 },
  { name: 'Lahore', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.5204, longitude: 74.3587 },
  { name: 'Lala Musa', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.7014, longitude: 73.9575 },
  { name: 'Layyah', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.9613, longitude: 70.939 },
  { name: 'Lodhran', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.5383, longitude: 71.6333 },
  { name: 'Mandi Bahauddin', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.587, longitude: 73.4912 },
  { name: 'Mianwali', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.5839, longitude: 71.537 },
  { name: 'Multan', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.1575, longitude: 71.5249 },
  { name: 'Murree', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 33.907, longitude: 73.3943 },
  { name: 'Muzaffargarh', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.0703, longitude: 71.1933 },
  { name: 'Nankana Sahib', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.4492, longitude: 73.7125 },
  { name: 'Narowal', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.102, longitude: 74.873 },
  { name: 'Okara', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.8081, longitude: 73.4458 },
  { name: 'Pakpattan', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.341, longitude: 73.3866 },
  { name: 'Pattoki', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.0214, longitude: 73.8528 },
  { name: 'Rahim Yar Khan', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 28.4202, longitude: 70.2952 },
  { name: 'Rajanpur', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 29.1041, longitude: 70.3297 },
  { name: 'Rawalpindi', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 33.5651, longitude: 73.0169 },
  { name: 'Sadiqabad', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 28.3062, longitude: 70.1306 },
  { name: 'Sahiwal', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.6682, longitude: 73.1114 },
  { name: 'Sambrial', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.4783, longitude: 74.3534 },
  { name: 'Samundri', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.064, longitude: 72.953 },
  { name: 'Sargodha', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.0836, longitude: 72.6711 },
  { name: 'Shakargarh', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.2636, longitude: 75.16 },
  { name: 'Sheikhupura', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 31.7167, longitude: 73.985 },
  { name: 'Sialkot', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.4945, longitude: 74.5229 },
  { name: 'Taunsa Sharif', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.7036, longitude: 70.6505 },
  { name: 'Taxila', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 33.7463, longitude: 72.8397 },
  { name: 'Toba Tek Singh', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.971, longitude: 72.4827 },
  { name: 'Vehari', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 30.0445, longitude: 72.3556 },
  { name: 'Wah Cantt', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 33.7715, longitude: 72.7511 },
  { name: 'Wazirabad', country: 'Pakistan', region: 'Pakistan — Punjab', latitude: 32.4432, longitude: 74.12 },

  // Pakistan — Sindh
  { name: 'Badin', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 24.656, longitude: 68.837 },
  { name: 'Dadu', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.7329, longitude: 67.7763 },
  { name: 'Digri', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.156, longitude: 69.111 },
  { name: 'Ghotki', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 28.006, longitude: 69.316 },
  { name: 'Hala', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.8146, longitude: 68.4219 },
  { name: 'Hyderabad', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.396, longitude: 68.3578 },
  { name: 'Jacobabad', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 28.2819, longitude: 68.4375 },
  { name: 'Jamshoro', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.4361, longitude: 68.2802 },
  { name: 'Kandhkot', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 28.2439, longitude: 69.1823 },
  { name: 'Karachi', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 24.8607, longitude: 67.0011 },
  { name: 'Kashmore', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 28.4326, longitude: 69.5836 },
  { name: 'Khairpur', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.5295, longitude: 68.7592 },
  { name: 'Kotri', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.3657, longitude: 68.3083 },
  { name: 'Kunri', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.178, longitude: 69.569 },
  { name: 'Larkana', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.559, longitude: 68.212 },
  { name: 'Matiari', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.5971, longitude: 68.4467 },
  { name: 'Matli', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.043, longitude: 68.656 },
  { name: 'Mirpur Khas', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.5276, longitude: 69.0159 },
  { name: 'Mirpur Mathelo', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 28.0211, longitude: 69.549 },
  { name: 'Mithi (Tharparkar)', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 24.7337, longitude: 69.7967 },
  { name: 'Moro', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.6631, longitude: 68.0002 },
  { name: 'Naushahro Feroze', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.8401, longitude: 68.1227 },
  { name: 'Nawabshah', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.2442, longitude: 68.41 },
  { name: 'Pano Aqil', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.8562, longitude: 69.111 },
  { name: 'Qambar', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.5875, longitude: 68.0007 },
  { name: 'Rohri', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.692, longitude: 68.895 },
  { name: 'Sakrand', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.1385, longitude: 68.2744 },
  { name: 'Sanghar', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.0466, longitude: 68.9481 },
  { name: 'Sehwan', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 26.425, longitude: 67.861 },
  { name: 'Shahdadkot', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.8473, longitude: 67.9067 },
  { name: 'Shikarpur', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.9571, longitude: 68.638 },
  { name: 'Sukkur', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 27.7052, longitude: 68.8574 },
  { name: 'Tando Adam', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.7682, longitude: 68.662 },
  { name: 'Tando Allahyar', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.4605, longitude: 68.7195 },
  { name: 'Tando Muhammad Khan', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.123, longitude: 68.536 },
  { name: 'Thatta', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 24.7475, longitude: 67.9235 },
  { name: 'Ubauro', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 28.1643, longitude: 69.7311 },
  { name: 'Umerkot', country: 'Pakistan', region: 'Pakistan — Sindh', latitude: 25.3616, longitude: 69.7362 },

  // Pakistan — Khyber Pakhtunkhwa
  { name: 'Abbottabad', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.1688, longitude: 73.2215 },
  { name: 'Akora Khattak', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0033, longitude: 72.1266 },
  { name: 'Alpuri (Shangla)', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.9206, longitude: 72.6327 },
  { name: 'Balakot', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.5477, longitude: 73.3507 },
  { name: 'Bannu', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 32.9889, longitude: 70.6056 },
  { name: 'Barikot', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.6778, longitude: 72.2226 },
  { name: 'Batagram', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.6796, longitude: 73.0263 },
  { name: 'Batkhela', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.6178, longitude: 71.9725 },
  { name: 'Buner (Daggar)', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.5112, longitude: 72.4823 },
  { name: 'Charsadda', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.1482, longitude: 71.7406 },
  { name: 'Chitral', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 35.8518, longitude: 71.7864 },
  { name: 'Dera Ismail Khan', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 31.832, longitude: 70.9024 },
  { name: 'Dir Upper', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 35.2074, longitude: 71.8768 },
  { name: 'Hangu', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 33.528, longitude: 71.057 },
  { name: 'Haripur', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 33.9946, longitude: 72.9106 },
  { name: 'Havelian', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0534, longitude: 73.1599 },
  { name: 'Jamrud', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0005, longitude: 71.372 },
  { name: 'Karak', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 33.1163, longitude: 71.0935 },
  { name: 'Kohat', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 33.5889, longitude: 71.4429 },
  { name: 'Kohistan (Dassu)', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 35.2917, longitude: 73.2906 },
  { name: 'Lakki Marwat', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 32.6079, longitude: 70.9114 },
  { name: 'Landi Kotal', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0989, longitude: 71.1455 },
  { name: 'Malakand', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.5656, longitude: 71.9304 },
  { name: 'Mansehra', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.3302, longitude: 73.1968 },
  { name: 'Mardan', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.1986, longitude: 72.0404 },
  { name: 'Mingora (Swat)', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.7717, longitude: 72.36 },
  { name: 'Miranshah', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 33.001, longitude: 70.068 },
  { name: 'Nowshera', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0153, longitude: 71.9747 },
  { name: 'Pabbi', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0097, longitude: 71.7945 },
  { name: 'Parachinar', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 33.8992, longitude: 70.1008 },
  { name: 'Peshawar', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0151, longitude: 71.5249 },
  { name: 'Shabqadar', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.2156, longitude: 71.5681 },
  { name: 'Swabi', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.1202, longitude: 72.4698 },
  { name: 'Takht-i-Bahi', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.282, longitude: 71.936 },
  { name: 'Tank', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 32.217, longitude: 70.383 },
  { name: 'Timergara (Dir Lower)', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.828, longitude: 71.841 },
  { name: 'Topi', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 34.0704, longitude: 72.6214 },
  { name: 'Wana', country: 'Pakistan', region: 'Pakistan — Khyber Pakhtunkhwa', latitude: 32.3069, longitude: 69.5725 },

  // Pakistan — Balochistan
  { name: 'Awaran', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 26.4568, longitude: 65.2314 },
  { name: 'Barkhan', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.8977, longitude: 69.5256 },
  { name: 'Bela', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 26.2271, longitude: 66.3111 },
  { name: 'Chaman', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.921, longitude: 66.4597 },
  { name: 'Dalbandin', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 28.8885, longitude: 64.4062 },
  { name: 'Dera Allah Yar', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 28.3735, longitude: 68.3508 },
  { name: 'Dera Bugti', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.0362, longitude: 69.1585 },
  { name: 'Dera Murad Jamali', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 28.5466, longitude: 68.2231 },
  { name: 'Dhadar (Bolan)', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.4749, longitude: 67.6517 },
  { name: 'Gwadar', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 25.1264, longitude: 62.3225 },
  { name: 'Harnai', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.1005, longitude: 67.9374 },
  { name: 'Hub', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 25.024, longitude: 66.893 },
  { name: 'Jiwani', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 25.048, longitude: 61.745 },
  { name: 'Kalat', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.0266, longitude: 66.5936 },
  { name: 'Kharan', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 28.5846, longitude: 65.415 },
  { name: 'Khuzdar', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 27.811, longitude: 66.617 },
  { name: 'Kohlu', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.8965, longitude: 69.2532 },
  { name: 'Loralai', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.3705, longitude: 68.598 },
  { name: 'Mach', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.8637, longitude: 67.3302 },
  { name: 'Mastung', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.7997, longitude: 66.8455 },
  { name: 'Musakhel', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.8594, longitude: 69.8221 },
  { name: 'Nushki', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.5522, longitude: 66.0229 },
  { name: 'Ormara', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 25.2088, longitude: 64.6357 },
  { name: 'Panjgur', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 26.9708, longitude: 64.0933 },
  { name: 'Pasni', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 25.2631, longitude: 63.469 },
  { name: 'Pishin', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.5818, longitude: 66.9941 },
  { name: 'Qila Abdullah', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.728, longitude: 66.661 },
  { name: 'Qila Saifullah', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.7008, longitude: 68.3598 },
  { name: 'Quetta', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.1798, longitude: 66.975 },
  { name: 'Sibi', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 29.543, longitude: 67.8773 },
  { name: 'Surab', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 28.4922, longitude: 66.2599 },
  { name: 'Turbat', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 26.0031, longitude: 63.0544 },
  { name: 'Usta Muhammad', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 28.179, longitude: 68.044 },
  { name: 'Uthal (Lasbela)', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 25.8072, longitude: 66.6219 },
  { name: 'Washuk', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 27.7167, longitude: 64.75 },
  { name: 'Zhob', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 31.3411, longitude: 69.4493 },
  { name: 'Ziarat', country: 'Pakistan', region: 'Pakistan — Balochistan', latitude: 30.3824, longitude: 67.7256 },

  // Pakistan — Gilgit-Baltistan
  { name: 'Astore', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 35.3667, longitude: 74.85 },
  { name: 'Chilas', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 35.4206, longitude: 74.0967 },
  { name: 'Gahkuch (Ghizer)', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 36.1768, longitude: 73.7638 },
  { name: 'Gilgit', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 35.9208, longitude: 74.3144 },
  { name: 'Hunza (Karimabad)', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 36.3167, longitude: 74.65 },
  { name: 'Khaplu', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 35.1612, longitude: 76.3372 },
  { name: 'Kharmang', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 34.9333, longitude: 76.2 },
  { name: 'Nagar', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 36.2833, longitude: 74.7333 },
  { name: 'Passu', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 36.4767, longitude: 74.8925 },
  { name: 'Shigar', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 35.425, longitude: 75.733 },
  { name: 'Skardu', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 35.2971, longitude: 75.6333 },
  { name: 'Sust', country: 'Pakistan', region: 'Pakistan — Gilgit-Baltistan', latitude: 36.6956, longitude: 74.8289 },

  // Pakistan — Azad Jammu & Kashmir
  { name: 'Abbaspur', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.8167, longitude: 73.9833 },
  { name: 'Athmuqam (Neelum)', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 34.5889, longitude: 73.9039 },
  { name: 'Bagh', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.9811, longitude: 73.7761 },
  { name: 'Barnala', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 32.8936, longitude: 74.2672 },
  { name: 'Bhimber', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 32.9746, longitude: 74.0785 },
  { name: 'Chakswari', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.2572, longitude: 73.7817 },
  { name: 'Dadyal', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.3469, longitude: 73.6869 },
  { name: 'Hajira', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.7711, longitude: 73.8969 },
  { name: 'Hattian Bala', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 34.1691, longitude: 73.743 },
  { name: 'Haveli (Forward Kahuta)', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.8833, longitude: 74.1 },
  { name: 'Kotli', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.5184, longitude: 73.9022 },
  { name: 'Mirpur', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.1484, longitude: 73.7518 },
  { name: 'Muzaffarabad', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 34.37, longitude: 73.4711 },
  { name: 'Pallandri', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.7156, longitude: 73.6853 },
  { name: 'Rawalakot', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.8578, longitude: 73.7604 },
  { name: 'Samahni', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.0819, longitude: 74.1325 },
  { name: 'Sehnsa', country: 'Pakistan', region: 'Pakistan — Azad Kashmir', latitude: 33.5044, longitude: 73.7747 },

  // International
  { name: 'Makkah', country: 'Saudi Arabia', region: 'International', latitude: 21.4225, longitude: 39.8262 },
  { name: 'Madinah', country: 'Saudi Arabia', region: 'International', latitude: 24.4672, longitude: 39.6112 },
  { name: 'Riyadh', country: 'Saudi Arabia', region: 'International', latitude: 24.7136, longitude: 46.6753 },
  { name: 'Dubai', country: 'UAE', region: 'International', latitude: 25.2048, longitude: 55.2708 },
  { name: 'Istanbul', country: 'Turkey', region: 'International', latitude: 41.0082, longitude: 28.9784 },
  { name: 'Cairo', country: 'Egypt', region: 'International', latitude: 30.0444, longitude: 31.2357 },
  { name: 'Delhi', country: 'India', region: 'International', latitude: 28.7041, longitude: 77.1025 },
  { name: 'Mumbai', country: 'India', region: 'International', latitude: 19.076, longitude: 72.8777 },
  { name: 'Dhaka', country: 'Bangladesh', region: 'International', latitude: 23.8103, longitude: 90.4125 },
  { name: 'Kuala Lumpur', country: 'Malaysia', region: 'International', latitude: 3.139, longitude: 101.6869 },
  { name: 'Jakarta', country: 'Indonesia', region: 'International', latitude: -6.2088, longitude: 106.8456 },
  { name: 'London', country: 'UK', region: 'International', latitude: 51.5072, longitude: -0.1276 },
  { name: 'Toronto', country: 'Canada', region: 'International', latitude: 43.6532, longitude: -79.3832 },
  { name: 'New York', country: 'USA', region: 'International', latitude: 40.7128, longitude: -74.006 },
];

export const CALCULATION_METHODS: Record<
  CalculationMethodId,
  { label: string; fajrAngle: number; ishaAngle?: number; ishaMinutes?: number }
> = {
  karachi: { label: 'University of Islamic Sciences, Karachi', fajrAngle: 18, ishaAngle: 18 },
  mwl: { label: 'Muslim World League (MWL)', fajrAngle: 18, ishaAngle: 17 },
  isna: { label: 'Islamic Society of North America (ISNA)', fajrAngle: 15, ishaAngle: 15 },
  umm_al_qura: { label: 'Umm al-Qura, Makkah', fajrAngle: 18.5, ishaMinutes: 90 },
  egypt: { label: 'Egyptian General Authority', fajrAngle: 19.5, ishaAngle: 17.5 },
};

export interface ComputedPrayerTimes {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

function fixAngle(angle: number): number {
  let a = angle - 360 * Math.floor(angle / 360);
  if (a < 0) a += 360;
  return a;
}

function fixHour(hour: number): number {
  let h = hour - 24 * Math.floor(hour / 24);
  if (h < 0) h += 24;
  return h;
}

function toJulianDay(year: number, month: number, day: number): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}

function sunPosition(jd: number): { declination: number; equation: number } {
  const d = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * d);
  const q = fixAngle(280.459 + 0.98564736 * d);
  const l = fixAngle(q + 1.915 * Math.sin(g * DEG_TO_RAD) + 0.02 * Math.sin(2 * g * DEG_TO_RAD));
  const e = 23.439 - 0.00000036 * d;
  const ra =
    Math.atan2(Math.cos(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD), Math.cos(l * DEG_TO_RAD)) *
    RAD_TO_DEG;
  const raHours = fixHour(ra / 15);
  const declination =
    Math.asin(Math.sin(e * DEG_TO_RAD) * Math.sin(l * DEG_TO_RAD)) * RAD_TO_DEG;
  const equation = q / 15 - raHours;
  return { declination, equation };
}

function hourAngleOffset(lat: number, decl: number, angleDeg: number): number {
  const term =
    (-Math.sin(angleDeg * DEG_TO_RAD) -
      Math.sin(lat * DEG_TO_RAD) * Math.sin(decl * DEG_TO_RAD)) /
    (Math.cos(lat * DEG_TO_RAD) * Math.cos(decl * DEG_TO_RAD));
  const clamped = Math.max(-0.9999, Math.min(0.9999, term));
  return (Math.acos(clamped) * RAD_TO_DEG) / 15;
}

function asrOffset(lat: number, decl: number, shadowFactor: number): number {
  const angleRad = Math.atan(
    1 / (shadowFactor + Math.tan(Math.abs(lat - decl) * DEG_TO_RAD))
  );
  const term =
    (Math.sin(angleRad) - Math.sin(lat * DEG_TO_RAD) * Math.sin(decl * DEG_TO_RAD)) /
    (Math.cos(lat * DEG_TO_RAD) * Math.cos(decl * DEG_TO_RAD));
  const clamped = Math.max(-0.9999, Math.min(0.9999, term));
  return (Math.acos(clamped) * RAD_TO_DEG) / 15;
}

function hoursToLocalDate(baseDate: Date, hours: number): Date {
  const totalMinutes = Math.round(fixHour(hours) * 60);
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), h, m, 0, 0);
}

/**
 * Computes offline local prayer times for a given date & coordinates using standard solar equations.
 */
export function calculatePrayerTimes(
  date: Date,
  latitude: number,
  longitude: number,
  methodId: CalculationMethodId,
  _school: AsrSchoolId = 'hanafi'
): ComputedPrayerTimes {
  const method = CALCULATION_METHODS[methodId];
  const tzOffsetHours = -date.getTimezoneOffset() / 60;
  const jd = toJulianDay(date.getFullYear(), date.getMonth() + 1, date.getDate()) - longitude / 360;
  const { declination, equation } = sunPosition(jd + 0.5);

  const dhuhrHours = fixHour(12 + tzOffsetHours - longitude / 15 - equation);
  const sunriseHours = dhuhrHours - hourAngleOffset(latitude, declination, 0.833);
  const maghribHours = dhuhrHours + hourAngleOffset(latitude, declination, 0.833);
  const fajrHours = dhuhrHours - hourAngleOffset(latitude, declination, method.fajrAngle);
  // Asr school is fixed to Hanafi (shadow factor = 2)
  const asrHours = dhuhrHours + asrOffset(latitude, declination, 2);

  const ishaHours = method.ishaMinutes
    ? maghribHours + method.ishaMinutes / 60
    : dhuhrHours + hourAngleOffset(latitude, declination, method.ishaAngle ?? 18);

  return {
    fajr: hoursToLocalDate(date, fajrHours),
    sunrise: hoursToLocalDate(date, sunriseHours),
    dhuhr: hoursToLocalDate(date, dhuhrHours),
    asr: hoursToLocalDate(date, asrHours),
    maghrib: hoursToLocalDate(date, maghribHours),
    isha: hoursToLocalDate(date, ishaHours),
  };
}

const KAABA_LAT = 21.422487;
const KAABA_LNG = 39.826206;

/**
 * Calculates Qibla initial great-circle bearing in degrees clockwise from true North (0..360) toward the Kaaba.
 */
export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const kaabaLat = KAABA_LAT * DEG_TO_RAD;
  const lat = latitude * DEG_TO_RAD;
  const deltaLng = (KAABA_LNG - longitude) * DEG_TO_RAD;

  const y = Math.sin(deltaLng) * Math.cos(kaabaLat);
  const x =
    Math.cos(lat) * Math.sin(kaabaLat) -
    Math.sin(lat) * Math.cos(kaabaLat) * Math.cos(deltaLng);
  if (Math.abs(x) < 1e-12 && Math.abs(y) < 1e-12) {
    return 0;
  }
  return fixAngle(Math.atan2(y, x) * RAD_TO_DEG);
}

/**
 * Calculates great-circle distance in kilometers from the given coordinates to the Kaaba.
 */
export function calculateDistanceToKaabaKm(latitude: number, longitude: number): number {
  const earthRadiusKm = 6371.0088;
  const phi1 = latitude * DEG_TO_RAD;
  const phi2 = KAABA_LAT * DEG_TO_RAD;
  const deltaPhi = (KAABA_LAT - latitude) * DEG_TO_RAD;
  const deltaLambda = (KAABA_LNG - longitude) * DEG_TO_RAD;

  const sinHalfPhi = Math.sin(deltaPhi / 2);
  const sinHalfLambda = Math.sin(deltaLambda / 2);
  const a =
    sinHalfPhi * sinHalfPhi +
    Math.cos(phi1) * Math.cos(phi2) * sinHalfLambda * sinHalfLambda;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  return earthRadiusKm * c;
}

const COMPASS_POINTS_16 = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW',
] as const;

export function getCardinalDirectionLabel(bearingDeg: number): string {
  const normalized = fixAngle(bearingDeg);
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS_16[index];
}

export function getNextPrayerInfo(
  times: ComputedPrayerTimes,
  now: Date
): { key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; time: Date; remainingMs: number } {
  const sequence: Array<{ key: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'; time: Date }> = [
    { key: 'fajr', time: times.fajr },
    { key: 'dhuhr', time: times.dhuhr },
    { key: 'asr', time: times.asr },
    { key: 'maghrib', time: times.maghrib },
    { key: 'isha', time: times.isha },
  ];
  for (const item of sequence) {
    if (item.time.getTime() > now.getTime()) {
      return { key: item.key, time: item.time, remainingMs: item.time.getTime() - now.getTime() };
    }
  }
  const tomorrowFajr = new Date(times.fajr.getTime() + 24 * 3600_000);
  return {
    key: 'fajr',
    time: tomorrowFajr,
    remainingMs: Math.max(0, tomorrowFajr.getTime() - now.getTime()),
  };
}

export function findNearestPresetCity(
  latitude: number,
  longitude: number,
  maxDistanceKm = 60
): { city: CityPreset; distanceKm: number } | null {
  const earthRadiusKm = 6371.0088;
  const phi1 = latitude * DEG_TO_RAD;
  let best: { city: CityPreset; distanceKm: number } | null = null;

  for (const city of PRESET_CITIES) {
    const phi2 = city.latitude * DEG_TO_RAD;
    const dPhi = (city.latitude - latitude) * DEG_TO_RAD;
    const dLng = (city.longitude - longitude) * DEG_TO_RAD;
    const sinHalfPhi = Math.sin(dPhi / 2);
    const sinHalfLng = Math.sin(dLng / 2);
    const a =
      sinHalfPhi * sinHalfPhi +
      Math.cos(phi1) * Math.cos(phi2) * sinHalfLng * sinHalfLng;
    const distanceKm = earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));

    if (distanceKm <= maxDistanceKm && (!best || distanceKm < best.distanceKm)) {
      best = { city, distanceKm };
    }
  }
  return best;
}

export function formatRemainingDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

export function formatPrayerClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
