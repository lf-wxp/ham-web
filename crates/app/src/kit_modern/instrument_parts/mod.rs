//! 仪器页的只读部件：页头读法索引、领域标签和页头下方的规模读数带。

mod domain_tag;
mod read_path;
mod readout_band;

pub use domain_tag::ModernDomainTag;
pub use read_path::{ModernReadPath, ReadPath, ReadPathItem, ReadPathTextItem};
pub(crate) use readout_band::count_unit;
pub use readout_band::{BandReading, ModernReadoutBand, ReadoutLayout};
