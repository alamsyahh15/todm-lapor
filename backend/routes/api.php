<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProofCompletionController;
use App\Http\Controllers\Api\PublicTrackingController;
use App\Http\Controllers\Api\RatingController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\StatisticsController;
use App\Http\Controllers\Api\StatisticsExportController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes v1 - LAPOR-TODM
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {

    // Authentication Routes
    Route::post('/auth/login', [AuthController::class, 'login']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/auth/me', [AuthController::class, 'me']);

        // Agency & Admin Management Endpoints
        Route::get('/agency/reports', [ReportController::class, 'listAgencyReports']);
        Route::post('/agency/reports/{id}/resolve', [ProofCompletionController::class, 'store']);
        Route::put('/agency/reports/{id}/status', [ReportController::class, 'updateStatus']);
    });

    // Public Transparency & Open Data Endpoints
    Route::prefix('public')->group(function () {
        Route::get('/reports/track/{ticket}', [PublicTrackingController::class, 'show']);
        Route::get('/reports/map', [ReportController::class, 'indexForMap']);
        Route::post('/reports', [ReportController::class, 'store']);
        Route::get('/instansi', [ReportController::class, 'listInstansi']);
        Route::get('/statistics/aggregate', [StatisticsController::class, 'aggregate']);
        Route::get('/statistics/export', [StatisticsExportController::class, 'export']);
        Route::post('/reports/{ticket}/rating', [RatingController::class, 'store']);
    });

});
