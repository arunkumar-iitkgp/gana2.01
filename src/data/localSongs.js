// Bundled tracks shipped with the app. These play instantly with no network.
// Each track follows the same shape as a normalized Audius track for uniform handling.

const FALLBACK_ART = require('../../assets/images_1.jpg');

const make = (id, title, artist, language, file) => ({
  id,
  title,
  artist,
  language,
  duration: 0,
  artwork: null,           // null -> UI will use fallback artwork
  artworkLocal: FALLBACK_ART,
  source: 'local',
  localSource: file,
});

export const LOCAL_SONGS = [
  make('local_waalian',         'Waalian',                 'Harnoor',         'Punjabi',  require('../../assets/waalian.mp3')),
  make('local_dopamine',        'Dopamine',                'Guru Randhawa',   'Punjabi',  require('../../assets/Guru_Randhawa_DOPAMINE.mp3')),
  make('local_azul',            'Azul',                    'Guru Randhawa',   'Punjabi',  require('../../assets/Guru_Randhawa_AZUL.mp3')),
  make('local_sirra',           'Sirra',                   'Guru Randhawa',   'Punjabi',  require('../../assets/Guru_Randhawa_Sirra.mp3')),
  make('local_kina_chir',       'Kina Chir',               'Harnoor',         'Punjabi',  require('../../assets/Kina_Chir.mp3')),
  make('local_haseen',          'Haseen',                  'Talwiinder',      'Punjabi',  require('../../assets/Talwiinder_Haseen.mp3')),
  make('local_sabat_batin',     'Sabat Batin Gal Sun',     'Various',         'Punjabi',  require('../../assets/Sabat_Batin_Gal_Sun.mp3')),
  make('local_kun_fay_kun',     'Kun Fay Kun',             'A.R. Rahman',     'Hindi',    require('../../assets/Kun_Fay_Kun.mp3')),
  make('local_sorry_sorry',     'Sorry Sorry',             'Pawan Singh',     'Bhojpuri', require('../../assets/Pawan_Singh__Sorry_Sorry_From_Bhojpuriya_Raja.mp3')),
  make('local_lolly_pop',       'Lolly Pop Lageli',        'Pawan Singh',     'Bhojpuri', require('../../assets/Pawan_Singh_Lolly_Pop_Lageli.mp3')),
  make('local_piya_ji',         'Piya Ji Ke Muski',        'Priyanka Singh',  'Bhojpuri', require('../../assets/Priyanka_Singh__Piya_Ji_Ke_Muski_From_Doli_Saja_Ke_Rakhna.mp3')),
];

export const PUNJABI_LOCAL = LOCAL_SONGS.filter((s) => s.language === 'Punjabi');
export const HINDI_LOCAL   = LOCAL_SONGS.filter((s) => s.language === 'Hindi');
export const BHOJPURI_LOCAL = LOCAL_SONGS.filter((s) => s.language === 'Bhojpuri');

export const FALLBACK_ARTWORK = FALLBACK_ART;
