import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, Car, Calendar, DollarSign, CheckCircle, Info, AlertCircle } from 'lucide-react';

const VehicleImportCalculator = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    vehicleType: '',
    engineCapacity: '',
    importScheme: '',
    purchaseDate: '',
    vehicleAge: 0,
    fuelType: 'gas',
    make: 'asian'
  });
  const [result, setResult] = useState(null);

  const totalSteps = 5;

  // Base duty structure for Asian makes (in USD)
  const baseDuties = {
    800: 4800,
    1000: 6000,
    1300: 13200,
    1500: 18590,
    1600: 22550,
    1800: 27940
  };

  const calculateDuty = () => {
    let baseDuty = 0;
    const cc = parseInt(formData.engineCapacity);

    // Determine base duty based on engine capacity
    if (cc <= 800) baseDuty = baseDuties[800];
    else if (cc <= 1000) baseDuty = baseDuties[1000];
    else if (cc <= 1300) baseDuty = baseDuties[1300];
    else if (cc <= 1500) baseDuty = baseDuties[1500];
    else if (cc <= 1600) baseDuty = baseDuties[1600];
    else if (cc <= 1800) baseDuty = baseDuties[1800];
    else {
      return {
        error: true,
        message: "Vehicles above 1800cc for Asian makes or vehicles of non-Asian makes have different duty structures. Please consult FBR directly."
      };
    }

    // Calculate depreciation (1% per month)
    const depreciationRate = formData.vehicleAge * 0.01;
    const depreciationAmount = baseDuty * depreciationRate;
    const dutyAfterDepreciation = baseDuty - depreciationAmount;

    // Note: As of July 2024, hybrid exemptions have been removed
    let finalDuty = dutyAfterDepreciation;
    let exemptionNote = "";

    if (formData.fuelType === 'electric') {
      exemptionNote = "Electric vehicles may have reduced customs duty (25% ad valorem). Please verify current rates with FBR.";
    } else if (formData.fuelType === 'hybrid') {
      exemptionNote = "Note: Hybrid vehicle exemptions (50%/25%) were removed effective July 1, 2024. Full duty applies.";
    }

    return {
      error: false,
      baseDuty,
      depreciationRate: (depreciationRate * 100).toFixed(0),
      depreciationAmount,
      finalDuty,
      exemptionNote,
      currency: 'USD'
    };
  };

  const handleNext = () => {
    if (step === totalSteps) {
      const calculationResult = calculateDuty();
      setResult(calculationResult);
    }
    setStep(Math.min(step + 1, totalSteps + 1));
  };

  const handleBack = () => {
    if (step === totalSteps + 1) {
      setResult(null);
    }
    setStep(Math.max(step - 1, 1));
  };

  const handleReset = () => {
    setStep(1);
    setFormData({
      vehicleType: '',
      engineCapacity: '',
      importScheme: '',
      purchaseDate: '',
      vehicleAge: 0,
      fuelType: 'gas',
      make: 'asian'
    });
    setResult(null);
  };

  const isStepValid = () => {
    switch(step) {
      case 1: return formData.importScheme !== '';
      case 2: return formData.make !== '';
      case 3: return formData.vehicleType !== '' && formData.engineCapacity !== '';
      case 4: return formData.fuelType !== '';
      case 5: return formData.vehicleAge >= 0;
      default: return true;
    }
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Import Scheme</h2>
              <p className="text-gray-600">Select the scheme under which you're importing the vehicle</p>
            </div>
            <div className="space-y-4">
              {[
                { value: 'transfer', label: 'Transfer of Residence', desc: 'For Pakistani nationals relocating' },
                { value: 'baggage', label: 'Personal Baggage', desc: 'For passengers bringing vehicles' },
                { value: 'gift', label: 'Gift Scheme', desc: 'For gifted vehicles from abroad' }
              ].map(scheme => (
                <button
                  key={scheme.value}
                  onClick={() => setFormData({...formData, importScheme: scheme.value})}
                  className={`w-full p-6 rounded-xl border-2 transition-all text-left ${
                    formData.importScheme === scheme.value 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}
                >
                  <div className="font-semibold text-lg text-gray-800">{scheme.label}</div>
                  <div className="text-gray-600 text-sm mt-1">{scheme.desc}</div>
                </button>
              ))}
            </div>
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mt-6">
              <div className="flex items-start">
                <Info className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
                <div className="text-sm text-amber-800">
                  <p className="font-semibold mb-1">Important Requirements:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Cars not older than 3 years</li>
                    <li>Other vehicles not older than 5 years</li>
                    <li>Motorcycles only under Transfer of Residence</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Vehicle Origin</h2>
              <p className="text-gray-600">Select the make/origin of your vehicle</p>
            </div>
            <div className="space-y-4">
              {[
                { value: 'asian', label: 'Asian Makes', desc: 'Japanese, Korean, Chinese vehicles (Toyota, Honda, Suzuki, etc.)' },
                { value: 'non-asian', label: 'Non-Asian Makes', desc: 'European, American vehicles (BMW, Mercedes, Ford, etc.)' }
              ].map(make => (
                <button
                  key={make.value}
                  onClick={() => setFormData({...formData, make: make.value})}
                  className={`w-full p-6 rounded-xl border-2 transition-all text-left ${
                    formData.make === make.value 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}
                >
                  <div className="font-semibold text-lg text-gray-800">{make.label}</div>
                  <div className="text-gray-600 text-sm mt-1">{make.desc}</div>
                </button>
              ))}
            </div>
            {formData.make === 'non-asian' && (
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-6">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    Non-Asian makes have different duty structures. This calculator is optimized for Asian makes. Please consult FBR for accurate rates.
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Vehicle Details</h2>
              <p className="text-gray-600">Specify the type and engine capacity</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Vehicle Type</label>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: 'car', label: 'Car', icon: '🚗' },
                    { value: 'suv', label: 'SUV/Jeep', icon: '🚙' },
                    { value: 'truck', label: 'Truck', icon: '🚚' },
                    { value: 'motorcycle', label: 'Motorcycle', icon: '🏍️' }
                  ].map(type => (
                    <button
                      key={type.value}
                      onClick={() => setFormData({...formData, vehicleType: type.value})}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        formData.vehicleType === type.value 
                          ? 'border-blue-500 bg-blue-50' 
                          : 'border-gray-200 hover:border-blue-300 bg-white'
                      }`}
                    >
                      <div className="text-3xl mb-2">{type.icon}</div>
                      <div className="font-medium text-gray-800">{type.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">Engine Capacity (CC)</label>
                <input
                  type="number"
                  value={formData.engineCapacity}
                  onChange={(e) => setFormData({...formData, engineCapacity: e.target.value})}
                  placeholder="e.g., 1500"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none"
                />
                <div className="mt-2 text-xs text-gray-500">
                  Common ranges: 660cc, 1000cc, 1300cc, 1500cc, 1800cc
                </div>
              </div>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Fuel Type</h2>
              <p className="text-gray-600">Select the fuel type of your vehicle</p>
            </div>
            <div className="space-y-4">
              {[
                { value: 'gas', label: 'Petrol/Diesel', desc: 'Standard combustion engine', icon: '⛽' },
                { value: 'hybrid', label: 'Hybrid Electric (HEV)', desc: 'Petrol + Electric motor', icon: '🔋' },
                { value: 'electric', label: 'Fully Electric (EV)', desc: 'Battery-powered only', icon: '⚡' }
              ].map(fuel => (
                <button
                  key={fuel.value}
                  onClick={() => setFormData({...formData, fuelType: fuel.value})}
                  className={`w-full p-6 rounded-xl border-2 transition-all text-left ${
                    formData.fuelType === fuel.value 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-300 bg-white'
                  }`}
                >
                  <div className="flex items-start">
                    <span className="text-3xl mr-4">{fuel.icon}</span>
                    <div>
                      <div className="font-semibold text-lg text-gray-800">{fuel.label}</div>
                      <div className="text-gray-600 text-sm mt-1">{fuel.desc}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            
            {formData.fuelType === 'hybrid' && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-red-800">
                    <p className="font-semibold mb-1">Important Update (July 2024):</p>
                    <p>The 50% and 25% duty exemptions for hybrid vehicles have been removed. Full import duty now applies to hybrid vehicles.</p>
                  </div>
                </div>
              </div>
            )}

            {formData.fuelType === 'electric' && (
              <div className="bg-green-50 border-l-4 border-green-500 p-4">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-green-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-green-800">
                    Electric vehicles may qualify for reduced customs duty (25% ad valorem). Verify current rates with FBR.
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Vehicle Age</h2>
              <p className="text-gray-600">Enter the age of your vehicle in months</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Vehicle Age (Months from Manufacturing Date)
                </label>
                <input
                  type="number"
                  value={formData.vehicleAge}
                  onChange={(e) => setFormData({...formData, vehicleAge: parseInt(e.target.value) || 0})}
                  placeholder="e.g., 24"
                  min="0"
                  max="36"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
                />
                <div className="mt-2 text-sm text-gray-600">
                  Age should be from manufacturing year, not registration date
                </div>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-2">Depreciation Benefit:</p>
                    <p>You receive a 1% reduction in duty per month based on vehicle age. For example, a 24-month-old vehicle gets 24% reduction.</p>
                  </div>
                </div>
              </div>

              <div className="bg-amber-50 border-l-4 border-amber-500 p-4">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div className="text-sm text-amber-800">
                    <p className="font-semibold mb-1">Age Restrictions:</p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>Cars: Maximum 3 years old</li>
                      <li>Other vehicles: Maximum 5 years old</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 6:
        if (!result) return null;
        
        if (result.error) {
          return (
            <div className="space-y-6">
              <div className="text-center mb-8">
                <AlertCircle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Additional Information Required</h2>
              </div>
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-6">
                <p className="text-amber-900">{result.message}</p>
              </div>
              <div className="bg-blue-50 border-l-4 border-blue-500 p-4">
                <div className="text-sm text-blue-800">
                  <p className="font-semibold mb-2">For accurate calculations, please:</p>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Visit the official FBR website: <a href="https://www.fbr.gov.pk" className="underline" target="_blank" rel="noopener">www.fbr.gov.pk</a></li>
                    <li>Contact FBR helpline: 0800-00-227</li>
                    <li>Visit nearest customs house with vehicle documents</li>
                  </ul>
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Calculation Complete</h2>
              <p className="text-gray-600">Estimated import duties and taxes</p>
            </div>

            <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl p-6 text-white">
              <div className="text-center">
                <div className="text-sm font-medium opacity-90 mb-2">Estimated Total Duty & Taxes</div>
                <div className="text-4xl font-bold">
                  ${result.finalDuty.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
                </div>
                <div className="text-sm opacity-90 mt-2">or equivalent in Pakistani Rupees</div>
              </div>
            </div>

            <div className="bg-white rounded-xl border-2 border-gray-200 overflow-hidden">
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b">
                  <span className="text-gray-600">Base Duty</span>
                  <span className="font-semibold text-gray-800">${result.baseDuty.toLocaleString()} USD</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b">
                  <span className="text-gray-600">Depreciation ({result.depreciationRate}%)</span>
                  <span className="font-semibold text-green-600">-${result.depreciationAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="font-semibold text-gray-800">Final Amount</span>
                  <span className="font-bold text-xl text-blue-600">${result.finalDuty.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD</span>
                </div>
              </div>
            </div>

            {result.exemptionNote && (
              <div className={`border-l-4 p-4 rounded-r-lg ${
                formData.fuelType === 'hybrid' ? 'bg-red-50 border-red-500' : 'bg-green-50 border-green-500'
              }`}>
                <div className="flex items-start">
                  <Info className={`w-5 h-5 mt-0.5 mr-3 flex-shrink-0 ${
                    formData.fuelType === 'hybrid' ? 'text-red-600' : 'text-green-600'
                  }`} />
                  <p className={`text-sm ${
                    formData.fuelType === 'hybrid' ? 'text-red-800' : 'text-green-800'
                  }`}>{result.exemptionNote}</p>
                </div>
              </div>
            )}

            <div className="bg-gray-50 rounded-xl p-6 space-y-3">
              <h3 className="font-semibold text-gray-800 mb-3">Your Vehicle Summary:</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Import Scheme:</span>
                  <p className="font-medium text-gray-800 capitalize">{formData.importScheme.replace('-', ' ')}</p>
                </div>
                <div>
                  <span className="text-gray-600">Vehicle Make:</span>
                  <p className="font-medium text-gray-800 capitalize">{formData.make === 'asian' ? 'Asian Makes' : 'Non-Asian Makes'}</p>
                </div>
                <div>
                  <span className="text-gray-600">Engine Capacity:</span>
                  <p className="font-medium text-gray-800">{formData.engineCapacity} CC</p>
                </div>
                <div>
                  <span className="text-gray-600">Fuel Type:</span>
                  <p className="font-medium text-gray-800 capitalize">{formData.fuelType === 'gas' ? 'Petrol/Diesel' : formData.fuelType}</p>
                </div>
                <div>
                  <span className="text-gray-600">Vehicle Age:</span>
                  <p className="font-medium text-gray-800">{formData.vehicleAge} months</p>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-xl p-4">
              <div className="flex items-start">
                <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
                <div className="text-sm text-yellow-900">
                  <p className="font-semibold mb-2">Important Disclaimer:</p>
                  <p>This is an estimated calculation based on FBR guidelines. Actual duties may vary based on:</p>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Exchange rate fluctuations</li>
                    <li>Additional customs assessments</li>
                    <li>Recent policy changes</li>
                    <li>Specific vehicle valuation</li>
                  </ul>
                  <p className="mt-3 font-medium">Always verify with FBR or customs authorities before import.</p>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 rounded-xl p-4">
              <h4 className="font-semibold text-blue-900 mb-2">Official Resources:</h4>
              <ul className="space-y-2 text-sm text-blue-800">
                <li>• FBR Website: <a href="https://www.fbr.gov.pk" className="underline font-medium" target="_blank" rel="noopener">www.fbr.gov.pk</a></li>
                <li>• FBR Helpline: 0800-00-227</li>
                <li>• Vehicle Import Guidelines: <a href="https://www.fbr.gov.pk/vehicles" className="underline font-medium" target="_blank" rel="noopener">FBR Vehicles Section</a></li>
              </ul>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6 text-white">
            <h1 className="text-3xl font-bold mb-2">Pakistan Vehicle Import Calculator</h1>
            <p className="text-blue-100">Calculate duties and taxes for importing vehicles into Pakistan</p>
          </div>

          {/* Progress Bar */}
          <div className="px-8 py-6 bg-gray-50 border-b">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Step {Math.min(step, totalSteps)} of {totalSteps}</span>
              <span className="text-sm font-medium text-gray-600">{Math.round((Math.min(step, totalSteps) / totalSteps) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2.5 rounded-full transition-all duration-300"
                style={{ width: `${(Math.min(step, totalSteps) / totalSteps) * 100}%` }}
              ></div>
            </div>
          </div>

          {/* Content */}
          <div className="px-8 py-8">
            {renderStep()}
          </div>

          {/* Navigation */}
          <div className="px-8 py-6 bg-gray-50 border-t flex justify-between">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="flex items-center px-6 py-3 bg-white border-2 border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Back
            </button>
            
            {step <= totalSteps ? (
              <button
                onClick={handleNext}
                disabled={!isStepValid()}
                className="flex items-center px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {step === totalSteps ? 'Calculate' : 'Next'}
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            ) : (
              <button
                onClick={handleReset}
                className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-all"
              >
                New Calculation
              </button>
            )}
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-6 text-center text-sm text-gray-600">
          <p>Data source: Federal Board of Revenue (FBR), Pakistan</p>
          <p className="mt-1">Last updated: November 2024 | For official information, visit <a href="https://www.fbr.gov.pk" className="text-blue-600 hover:underline" target="_blank" rel="noopener">www.fbr.gov.pk</a></p>
        </div>
      </div>
    </div>
  );
};

export default VehicleImportCalculator;