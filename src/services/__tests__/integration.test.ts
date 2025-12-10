// ========================================
// INTEGRATION TEST - FULL CRUD FLOW
// ========================================
// Test toàn bộ flow: Login → Create → Read → Update → Delete

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import {
    saveUser,
    clearUser,
    isAuthenticated,
    canPerformCRUD,
    debugAuthState
} from '../../utils/auth.utils';
import movieService from '@/services/movie.service';
import { User, ThemPhimRequest } from '@/types';

// ========================================
// TEST CONFIGURATION
// ========================================

const TEST_ADMIN_USER: User = {
    taiKhoan: "admin_test",
    email: "admin@test.com",
    soDt: "0123456789",
    maNhom: "GP01",
    maLoaiNguoiDung: "QuanTri",
    hoTen: "Admin Test",
    // NOTE: Replace with REAL token from your login
    accessToken: "YOUR_REAL_TOKEN_HERE"
};

const TEST_MOVIE_DATA: ThemPhimRequest = {
    tenPhim: `Test Movie ${Date.now()}`,
    trailer: "https://www.youtube.com/watch?v=test",
    moTa: "This is a test movie created by automated test",
    ngayKhoiChieu: "2025-12-25",
    sapChieu: false,
    dangChieu: true,
    hot: true,
    danhGia: 8,
    maNhom: "GP01",
    hinhAnh: new File(["test"], "test.jpg", { type: "image/jpeg" })
};

// ========================================
// INTEGRATION TESTS
// ========================================

describe('Integration Test: Full CRUD Flow', () => {
    let createdMovieId: number | null = null;

    beforeAll(() => {
        console.log('🧪 Starting integration tests...');
        console.log('⚠️ NOTE: Replace TEST_ADMIN_USER.accessToken with real token!');
    });

    afterAll(() => {
        clearUser();
        console.log('✅ Integration tests completed');
    });

    // ========================================
    // 1. AUTHENTICATION TEST
    // ========================================

    describe('Step 1: Authentication', () => {
        it('should authenticate admin user', () => {
            // Save user to localStorage
            saveUser(TEST_ADMIN_USER);

            // Verify authentication
            expect(isAuthenticated()).toBe(true);
            expect(canPerformCRUD()).toBe(true);

            // Debug auth state
            debugAuthState();

            console.log('✅ Authentication successful');
        });
    });

    // ========================================
    // 2. READ TEST (Before CRUD)
    // ========================================

    describe('Step 2: Read Movies (Before CRUD)', () => {
        it('should fetch list of movies', async () => {
            const movies = await movieService.getMovies();

            expect(Array.isArray(movies)).toBe(true);
            expect(movies.length).toBeGreaterThan(0);

            console.log(`✅ Fetched ${movies.length} movies`);
        });

        it('should fetch movies with pagination', async () => {
            const result = await movieService.getMoviesPaginated({
                soTrang: 1,
                soPhanTuTrenTrang: 10
            });

            expect(result).toHaveProperty('items');
            expect(result).toHaveProperty('totalCount');
            expect(result).toHaveProperty('totalPages');

            console.log(`✅ Paginated: ${result.totalCount} total movies`);
        });

        it('should fetch banners', async () => {
            const banners = await movieService.getBanners();

            expect(Array.isArray(banners)).toBe(true);

            console.log(`✅ Fetched ${banners.length} banners`);
        });
    });

    // ========================================
    // 3. CREATE TEST
    // ========================================

    describe('Step 3: Create Movie', () => {
        it('should create new movie (ADMIN ONLY)', async () => {
            // Verify admin permission
            if (!canPerformCRUD()) {
                throw new Error('User does not have CRUD permission');
            }

            // Create movie
            const result = await movieService.createMovie(TEST_MOVIE_DATA);

            expect(result).toBeTruthy();
            console.log('✅ Movie created:', result);

            // Fetch movies to get the new movie ID
            const movies = await movieService.getMovies();
            const newMovie = movies.find(m => m.tenPhim === TEST_MOVIE_DATA.tenPhim);

            if (newMovie) {
                createdMovieId = newMovie.maPhim;
                console.log(`✅ Created movie ID: ${createdMovieId}`);
            }
        });

        it('should fail validation with invalid data', async () => {
            const invalidData = {
                ...TEST_MOVIE_DATA,
                tenPhim: '', // Empty name should fail
            };

            await expect(movieService.createMovie(invalidData)).rejects.toThrow();
            console.log('✅ Validation works correctly');
        });
    });

    // ========================================
    // 4. READ TEST (After Create)
    // ========================================

    describe('Step 4: Read Created Movie', () => {
        it('should fetch movie details by ID', async () => {
            if (!createdMovieId) {
                console.warn('⚠️ Skipping: No movie ID available');
                return;
            }

            const movie = await movieService.getMovieById(createdMovieId);

            expect(movie).toBeTruthy();
            expect(movie.maPhim).toBe(createdMovieId);
            expect(movie.tenPhim).toBe(TEST_MOVIE_DATA.tenPhim);

            console.log('✅ Fetched movie details:', movie.tenPhim);
        });
    });

    // ========================================
    // 5. UPDATE TEST
    // ========================================

    describe('Step 5: Update Movie', () => {
        it('should update movie (ADMIN ONLY)', async () => {
            if (!createdMovieId) {
                console.warn('⚠️ Skipping: No movie ID available');
                return;
            }

            if (!canPerformCRUD()) {
                throw new Error('User does not have CRUD permission');
            }

            const updateData = {
                maPhim: createdMovieId,
                tenPhim: `${TEST_MOVIE_DATA.tenPhim} (Updated)`,
                trailer: TEST_MOVIE_DATA.trailer,
                moTa: "Updated description",
                ngayKhoiChieu: TEST_MOVIE_DATA.ngayKhoiChieu,
                sapChieu: TEST_MOVIE_DATA.sapChieu,
                dangChieu: TEST_MOVIE_DATA.dangChieu,
                hot: TEST_MOVIE_DATA.hot,
                danhGia: 9, // Changed rating
                maNhom: TEST_MOVIE_DATA.maNhom,
                hinhAnh: undefined // No image update
            };

            const result = await movieService.updateMovie(updateData);

            expect(result).toBeTruthy();
            console.log('✅ Movie updated:', result);

            // Verify update
            const updatedMovie = await movieService.getMovieById(createdMovieId);
            expect(updatedMovie.danhGia).toBe(9);

            console.log('✅ Update verified');
        });
    });

    // ========================================
    // 6. DELETE TEST
    // ========================================

    describe('Step 6: Delete Movie', () => {
        it('should delete movie (ADMIN ONLY)', async () => {
            if (!createdMovieId) {
                console.warn('⚠️ Skipping: No movie ID available');
                return;
            }

            if (!canPerformCRUD()) {
                throw new Error('User does not have CRUD permission');
            }

            const result = await movieService.deleteMovie(createdMovieId);

            expect(result).toBeTruthy();
            console.log('✅ Movie deleted:', result);

            // Verify deletion
            await expect(
                movieService.getMovieById(createdMovieId)
            ).rejects.toThrow();

            console.log('✅ Deletion verified');
        });
    });

    // ========================================
    // 7. AUTHORIZATION TEST
    // ========================================

    describe('Step 7: Authorization Check', () => {
        it('should fail CRUD without admin permission', async () => {
            // Logout admin
            clearUser();

            // Verify no permission
            expect(isAuthenticated()).toBe(false);
            expect(canPerformCRUD()).toBe(false);

            console.log('✅ Authorization check works correctly');
        });
    });
});

// ========================================
// PERFORMANCE TESTS
// ========================================

describe('Performance Tests', () => {
    it('should fetch movies list in < 2 seconds', async () => {
        const start = Date.now();
        await movieService.getMovies();
        const duration = Date.now() - start;

        expect(duration).toBeLessThan(2000);
        console.log(`✅ Fetch time: ${duration}ms`);
    });

    it('should handle concurrent requests', async () => {
        const promises = [
            movieService.getMovies(),
            movieService.getBanners(),
            movieService.getMoviesPaginated({ soTrang: 1, soPhanTuTrenTrang: 10 })
        ];

        const results = await Promise.all(promises);

        expect(results).toHaveLength(3);
        console.log('✅ Concurrent requests handled successfully');
    });
});

// ========================================
// ERROR HANDLING TESTS
// ========================================

describe('Error Handling Tests', () => {
    it('should handle network errors gracefully', async () => {
        // This will timeout or fail depending on network
        const invalidId = 999999999;

        await expect(
            movieService.getMovieById(invalidId)
        ).rejects.toThrow();

        console.log('✅ Error handling works');
    });

    it('should handle validation errors', async () => {
        const invalidData = {
            tenPhim: '', // Empty
            danhGia: 15, // > 10
        };

        await expect(
            movieService.createMovie(invalidData as never)
        ).rejects.toThrow();

        console.log('✅ Validation errors handled');
    });
});
