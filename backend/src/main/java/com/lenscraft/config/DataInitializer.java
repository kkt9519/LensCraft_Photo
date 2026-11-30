package com.lenscraft.config;

import com.lenscraft.entity.*;
import com.lenscraft.repository.*;
import com.lenscraft.util.SlugUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.util.*;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final PhotoRepository photoRepository;
    private final PhotographyServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    private final boolean seedEnabled;
    private final String seedAdminPassword;
    private final String seedUserPassword;

    public DataInitializer(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            PhotoRepository photoRepository,
            PhotographyServiceRepository serviceRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.enabled:true}") boolean seedEnabled,
            @Value("${app.seed.admin-password:}") String seedAdminPassword,
            @Value("${app.seed.user-password:}") String seedUserPassword
    ) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.photoRepository = photoRepository;
        this.serviceRepository = serviceRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
        this.seedAdminPassword = seedAdminPassword;
        this.seedUserPassword = seedUserPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled) {
            return;
        }

        log.info("DataInitializer: seeding categories...");
        Map<String, Category> categories = seedCategories();
        log.info("DataInitializer: seeding services...");
        seedServices();
        log.info("DataInitializer: seeding users...");
        User curator = seedUsersIfEmpty();
        log.info("DataInitializer: seeding stock portfolio...");
        seedPublicStockPortfolio(curator, categories);
        log.info("DataInitializer: completed.");
    }

    private Map<String, Category> seedCategories() {
        List<String[]> specs = List.of(
            new String[]{"Wedding", "Timeless ceremony, vows, and candid reception storytelling."},
            new String[]{"Portrait", "Expressive studio and natural-light editorial portraits."},
            new String[]{"Fashion", "High-contrast lookbooks, silhouettes, and runway aesthetics."},
            new String[]{"Nature", "Serene landscapes, golden hour horizons, and botanical calm."},
            new String[]{"Wildlife", "Untamed fauna captured respectfully in natural habitats."},
            new String[]{"Travel", "Architectural heritage, coastal towns, and cultural journeys."},
            new String[]{"Events", "Galas, exhibitions, live performances, and milestone gatherings."}
        );

        Map<String, Category> map = new LinkedHashMap<>();
        for (String[] spec : specs) {
            String name = spec[0];
            String desc = spec[1];
            Category category = categoryRepository.findByNameIgnoreCase(name).orElseGet(() -> {
                Category c = new Category();
                c.setName(name);
                c.setSlug(SlugUtil.toSlug(name));
                c.setDescription(desc);
                return categoryRepository.save(c);
            });
            map.put(name, category);
        }
        return map;
    }

    private void seedServices() {
        if (serviceRepository.count() > 0) {
            return;
        }

        List<PhotographyServiceItem> items = List.of(
            buildService(
                "Wedding Photography",
                "Full-day documentary and fine-art wedding coverage capturing preparation, ceremony, portraits, and evening celebrations.",
                new BigDecimal("2400.00"),
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
                "8-10 Hours",
                "450+ curated high-resolution photographs, private online gallery, print-ready archive",
                1
            ),
            buildService(
                "Pre-Wedding Photography",
                "Intimate golden-hour engagement and couple storytelling sessions tailored to meaningful locations.",
                new BigDecimal("850.00"),
                "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
                "3 Hours",
                "90+ color-graded editorial photographs, wardrobe & location planning guide",
                2
            ),
            buildService(
                "Portrait Photography",
                "Minimalist studio and environmental portraits crafted for creatives, founders, artists, and families.",
                new BigDecimal("420.00"),
                "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1200&q=80",
                "90 Minutes",
                "35 retouched fine-art portraits in color and monochrome",
                3
            ),
            buildService(
                "Fashion Photography",
                "Editorial campaign production, designer lookbooks, and studio lighting direction for emerging labels.",
                new BigDecimal("1400.00"),
                "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80",
                "Half Day (4 Hours)",
                "60 editorial campaign plates, commercial web & print licensing",
                4
            ),
            buildService(
                "Nature Photography",
                "Fine-art landscape commissions and botanical series crafted for architectural interiors and galleries.",
                new BigDecimal("650.00"),
                "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
                "Custom Field Session",
                "Archival pigment-ready masters and digital collection",
                5
            ),
            buildService(
                "Travel Photography",
                "Visual storytelling for boutique hotels, tourism boards, and editorial travel publications.",
                new BigDecimal("1600.00"),
                "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80",
                "Full Day / Multi-Day",
                "120+ location & lifestyle frames, editorial licensing package",
                6
            ),
            buildService(
                "Event Photography",
                "Discreet, crisp coverage for cultural exhibitions, private dinners, conferences, and milestone evenings.",
                new BigDecimal("750.00"),
                "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
                "4 Hours",
                "180+ next-day press & social highlights, full event gallery",
                7
            )
        );
        serviceRepository.saveAll(items);
    }

    private PhotographyServiceItem buildService(
            String title,
            String description,
            BigDecimal price,
            String imageUrl,
            String duration,
            String deliverables,
            int order
    ) {
        PhotographyServiceItem item = new PhotographyServiceItem();
        item.setTitle(title);
        item.setSlug(SlugUtil.toSlug(title));
        item.setDescription(description);
        item.setStartingPrice(price);
        item.setImageUrl(imageUrl);
        item.setDurationLabel(duration);
        item.setDeliverables(deliverables);
        item.setDisplayOrder(order);
        item.setActive(true);
        return item;
    }

    private User seedUsersIfEmpty() {
        Optional<User> existingAdmin = userRepository.findByEmailIgnoreCase("admin@lenscraft.studio");
        if (existingAdmin.isPresent()) {
            return existingAdmin.get();
        }
        if (userRepository.count() > 0) {
            return userRepository.findAll().get(0);
        }

        String adminPass = (seedAdminPassword != null && !seedAdminPassword.isBlank())
            ? seedAdminPassword
            : generateTemporaryPassword();
        String userPass = (seedUserPassword != null && !seedUserPassword.isBlank())
            ? seedUserPassword
            : generateTemporaryPassword();

        User admin = new User();
        admin.setFullName("LensCraft Studio Admin");
        admin.setEmail("admin@lenscraft.studio");
        admin.setPassword(passwordEncoder.encode(adminPass));
        admin.setRole(Role.ADMIN);
        admin.setLocation("New York, NY");
        admin.setBio("Lead Curator & Studio Director at LensCraft.");
        admin.setActive(true);
        User savedAdmin = userRepository.save(admin);

        User demoUser = new User();
        demoUser.setFullName("Elena Vance");
        demoUser.setEmail("elena@lenscraft.studio");
        demoUser.setPassword(passwordEncoder.encode(userPass));
        demoUser.setRole(Role.USER);
        demoUser.setLocation("San Francisco, CA");
        demoUser.setBio("Fine-art and documentary photographer.");
        demoUser.setActive(true);
        userRepository.save(demoUser);

        if (seedAdminPassword == null || seedAdminPassword.isBlank()) {
            log.info("Seeded initial ADMIN account: admin@lenscraft.studio (temporary password: {})", adminPass);
        }
        if (seedUserPassword == null || seedUserPassword.isBlank()) {
            log.info("Seeded initial USER account: elena@lenscraft.studio (temporary password: {})", userPass);
        }

        return savedAdmin;
    }

    private String generateTemporaryPassword() {
        String chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$";
        SecureRandom rng = new SecureRandom();
        StringBuilder sb = new StringBuilder("Lc!");
        for (int i = 0; i < 10; i++) {
            sb.append(chars.charAt(rng.nextInt(chars.length())));
        }
        sb.append("9aA");
        return sb.toString();
    }

    private void seedPublicStockPortfolio(User curator, Map<String, Category> categories) {
        if (photoRepository.countByIsPublicTrue() >= 20) {
            return;
        }

        List<StockPhotoSpec> specs = List.of(
            // Wedding (4)
            new StockPhotoSpec("Golden Hour Vows", "Intimate outdoor vows framed by warm late-afternoon light.", "Tuscany, Italy", "Wedding",
                "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
                "Bride and groom holding hands during an outdoor golden hour wedding ceremony"),
            new StockPhotoSpec("Veil in the Breeze", "Soft monochrome-inspired bridal silhouette against coastal cliffs.", "Big Sur, California", "Wedding",
                "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
                "Couple walking along a scenic ridge with flowing bridal veil"),
            new StockPhotoSpec("Candlelit Reception", "Warm amber glow over a minimalist botanical reception table.", "Provence, France", "Wedding",
                "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80",
                "Minimalist floral wedding table setting illuminated by taper candles"),
            new StockPhotoSpec("First Dance Quietude", "Candid embrace beneath string lights at twilight.", "Lake Como, Italy", "Wedding",
                "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80",
                "Newlyweds embracing softly during twilight portrait session"),

            // Portrait (4)
            new StockPhotoSpec("Window Light Study", "Natural directional window light highlighting quiet poise.", "Paris, France", "Portrait",
                "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=1200&q=80",
                "Minimalist studio portrait bathed in soft directional light"),
            new StockPhotoSpec("Monochrome Character", "High-contrast black and white studio character portrait.", "London, UK", "Portrait",
                "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1200&q=80",
                "Expressive monochrome portrait with crisp studio shadow"),
            new StockPhotoSpec("Warm Linen Morning", "Editorial lifestyle portrait in neutral beige studio tones.", "Copenhagen, Denmark", "Portrait",
                "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=80",
                "Close-up editorial portrait in natural light against soft neutral backdrop"),
            new StockPhotoSpec("Artist in Residence", "Environmental portrait captured inside a sunlit creative atelier.", "Brooklyn, New York", "Portrait",
                "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1200&q=80",
                "Warm natural-light portrait of a creative subject smiling subtly"),

            // Fashion (3)
            new StockPhotoSpec("Architectural Drape", "Tailored neutral coat photographed against brutalist limestone.", "Milan, Italy", "Fashion",
                "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=1200&q=80",
                "High-fashion editorial model in structured neutral outerwear"),
            new StockPhotoSpec("Silk & Shadow", "Fluid evening silhouette sculpted by crisp studio key lighting.", "Paris, France", "Fashion",
                "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80",
                "Contemporary fashion lookbook portrait in clean minimalist styling"),
            new StockPhotoSpec("Autumn Atelier", "Layered wool and cashmere textures in soft overcast daylight.", "Stockholm, Sweden", "Fashion",
                "https://images.unsplash.com/photo-1483985988635-767283938b19?auto=format&fit=crop&w=1200&q=80",
                "Editorial fashion walk captured in muted urban tones"),

            // Nature (4)
            new StockPhotoSpec("Alpine Mist at Dawn", "Low valley fog drifting across evergreen mountain ridges.", "Dolomites, Italy", "Nature",
                "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80",
                "Misty mountain peaks glowing softly at sunrise"),
            new StockPhotoSpec("Stillness on the Fjord", "Mirror-like glacial waters reflecting snow-dusted granite.", "Lofoten, Norway", "Nature",
                "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80",
                "Calm alpine lake reflecting towering granite peaks at golden hour"),
            new StockPhotoSpec("Redwood Canopy", "Sunbeams filtering cleanly through ancient coastal forest mist.", "Oregon Coast, USA", "Nature",
                "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1200&q=80",
                "Shafts of morning sunlight piercing through tall forest trees"),
            new StockPhotoSpec("Dunes in Silence", "Minimalist wind-carved sand curves under soft twilight.", "Namib Desert", "Nature",
                "https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&w=1200&q=80",
                "Sweeping desert sand dunes with crisp shadow line"),

            // Wildlife (3)
            new StockPhotoSpec("Monarch of the Ridge", "Wild stag standing alert in cool highland morning frost.", "Scottish Highlands", "Wildlife",
                "https://images.unsplash.com/photo-1484406566174-9da000fda645?auto=format&fit=crop&w=1200&q=80",
                "Wild deer standing calmly amidst misty highland brush"),
            new StockPhotoSpec("Arctic Fox in Snow", "Quiet wildlife observation on a white winter expanse.", "Svalbard, Norway", "Wildlife",
                "https://images.unsplash.com/photo-1516934024742-b461fba47600?auto=format&fit=crop&w=1200&q=80",
                "Fox resting quietly in soft natural habitat"),
            new StockPhotoSpec("Savanna Horizon", "Majestic elephant herd crossing dusty golden grasslands.", "Amboseli, Kenya", "Wildlife",
                "https://images.unsplash.com/photo-1564760055775-d63b17a55c44?auto=format&fit=crop&w=1200&q=80",
                "Wild elephant walking across golden savanna at dusk"),

            // Travel (3)
            new StockPhotoSpec("Santorini Whitewash", "Sun-bleached geometric steps overlooking the Aegean blue.", "Oia, Greece", "Travel",
                "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80",
                "Minimalist whitewashed Mediterranean architecture overlooking the sea"),
            new StockPhotoSpec("Kyoto Lantern Alley", "Quiet rain-slicked cobblestones at dusk in historic Gion.", "Kyoto, Japan", "Travel",
                "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80",
                "Traditional Japanese wooden street illuminated by warm lanterns at twilight"),
            new StockPhotoSpec("Desert Highway", "Open horizon storytelling across sweeping terracotta canyons.", "Utah, USA", "Travel",
                "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=80",
                "Open scenic road stretching toward distant desert mountains"),

            // Events (3)
            new StockPhotoSpec("Gallery Opening Night", "Warm architectural lighting across an evening art exhibition.", "SoHo, New York", "Events",
                "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=1200&q=80",
                "Guests mingling in a refined evening exhibition hall"),
            new StockPhotoSpec("Symphony Encore", "Atmospheric stage lighting during an intimate chamber concert.", "Vienna, Austria", "Events",
                "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=1200&q=80",
                "Live evening stage performance bathed in dramatic warm spotlight"),
            new StockPhotoSpec("Keynote & Conversation", "Crisp documentary frame from an international design summit.", "Zurich, Switzerland", "Events",
                "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
                "Audience gathered inside a modern conference auditorium")
        );

        List<Photo> toSave = new ArrayList<>();
        for (StockPhotoSpec spec : specs) {
            Category cat = categories.get(spec.categoryName());
            if (cat == null) continue;
            Photo photo = new Photo();
            photo.setTitle(spec.title());
            photo.setDescription(spec.description());
            photo.setLocation(spec.location());
            photo.setExternalUrl(spec.url());
            photo.setAltText(spec.altText());
            photo.setPublic(true);
            photo.setCategory(cat);
            photo.setUser(curator);
            toSave.add(photo);
        }
        photoRepository.saveAll(toSave);
    }

    private record StockPhotoSpec(
        String title,
        String description,
        String location,
        String categoryName,
        String url,
        String altText
    ) {}
}
